import { NextRequest, NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { sendWelcomeEmail } from "@/lib/email/send";
import { notifyAdminNewSignup } from "@/lib/notify-admin";
import { seedDefaultServices } from "@/lib/services/seed";
import { TRIAL_PLAN_LIMITS } from "@/lib/entitlements";
import { limitByIp, clientIp, tooManyRequests } from "@/lib/rate-limit";
import { detectBot, BOT_REJECTION_MESSAGE } from "@/lib/bot-guard";
import { isMobileApp, getMobileAppPlatform } from "@/lib/mobile-app";
import { sendOnboardingWaAfter } from "@/lib/wa-templates/onboarding-send";
import { isValidTaxNumber, normalizeTaxNumber, TAX_NUMBER_ERROR } from "@/lib/tax-number";
import { logAccess } from "@/lib/access-log";

const VALID_BUSINESS_TYPES = new Set([
  "kuafor","berber","guzellik","spa","nail","estetik","makyaj","tattoo","diyetisyen","kas_kirpik","pet_kuafor","diger",
]);

const EMAIL_RE = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

// Native uygulamada (App Store 3.1.1) "plan seçin" yönlendirmesi yapılmaz.
const RETURNING_EXPIRED_MSG_NATIVE =
  "Bu bilgilerle daha önce bir işletme hesabı açılmış ve 14 günlük deneme süresi dolmuş. " +
  "Giriş yaparak kaldığınız yerden devam edebilirsiniz — verileriniz duruyor.";

const RETURNING_EXPIRED_MSG =
  "Bu bilgilerle daha önce bir işletme hesabı açılmış ve 14 günlük deneme süresi dolmuş. " +
  "Giriş yapıp bir plan seçerek kaldığınız yerden devam edebilirsiniz — verileriniz duruyor.";

/**
 * Bu e-posta veya telefonla daha önce açılmış, DENEMESİ DOLMUŞ bir işletme var mı?
 * Varsa kullanıcıyı "yeni hesap" yerine "giriş yap + plan seç" akışına
 * yönlendiren mesaj döner. Aktif abonelikli / süren denemeli işletmeler için
 * null döner — "bu telefon aktif bir işletmede kullanılıyor" gibi bir bilgi
 * sızdırmamak için yalnızca "deneme dolmuş" durumu açıkça belirtilir.
 */
async function returningExpiredTrialMessage(
  admin: SupabaseClient,
  email: string,
  phone: string | null,
): Promise<string | null> {
  const nowIso = new Date().toISOString();
  type OrgRow = { plan?: string | null; trial_ends_at?: string | null; phone?: string | null };
  const rows: OrgRow[] = [];

  const { data: byEmail } = await admin
    .from("organizations")
    .select("plan, trial_ends_at")
    .ilike("email", email)
    .limit(5);
  if (byEmail) rows.push(...(byEmail as OrgRow[]));

  const digits = (phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    const { data: byPhone } = await admin
      .from("organizations")
      .select("plan, trial_ends_at, phone")
      .ilike("phone", `%${digits.slice(-4)}%`)
      .limit(20);
    for (const o of (byPhone ?? []) as OrgRow[]) {
      if ((o.phone || "").replace(/\D/g, "").slice(-10) === digits) rows.push(o);
    }
  }

  const expired = rows.some(
    (o) => o.plan === "trial" && !!o.trial_ends_at && o.trial_ends_at < nowIso,
  );
  return expired ? RETURNING_EXPIRED_MSG : null;
}

function safeTimezone(tz: unknown): string {
  if (typeof tz !== "string" || !tz) return "Europe/Istanbul";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "Europe/Istanbul";
  }
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[çÇ]/g, "c").replace(/[ğĞ]/g, "g")
    .replace(/[ıİiİ]/g, "i").replace(/[öÖ]/g, "o")
    .replace(/[şŞ]/g, "s").replace(/[üÜ]/g, "u")
    .replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-")
    .replace(/^-|-$/g, "").slice(0, 35);
}

export async function POST(req: NextRequest) {
  // Kayıt ucu botlar için en cazip hedef: her başarılı çağrı bir Supabase auth
  // kullanıcısı, bir organizasyon, varsayılan hizmet kataloğu, bir hoş geldin
  // e-postası (Resend kotası) ve bir Telegram admin bildirimi üretir. Üstelik
  // e-posta doğrulaması `email_confirm: true` ile atlandığı için sahte adresle
  // sınırsız 14 günlük deneme hesabı açılabiliyordu.
  const ipLimit = limitByIp(req, "register", 5, 60 * 60 * 1000);
  if (!ipLimit.ok) {
    return tooManyRequests(
      ipLimit,
      "Bu ağdan kısa sürede çok fazla kayıt denemesi yapıldı. Lütfen daha sonra tekrar deneyin."
    ) as unknown as NextResponse;
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const VALID_LOCALES = new Set(["tr", "en", "ru", "ar", "de", "es"]);
  const { email, password, salonName, fullName, phone, businessType, timezone, locale, kvkkConsent, marketingConsent } = body as {
    email: string; password: string; salonName: string;
    fullName: string; phone: string; businessType: string;
    timezone?: string; locale?: string; kvkkConsent: boolean; marketingConsent: boolean;
  };

  // VKN/TCKN opsiyonel — boş gelebilir, doluysa 10 veya 11 hane olmalı.
  const taxNumber = normalizeTaxNumber((body as { taxNumber?: unknown }).taxNumber);
  if (!isValidTaxNumber(taxNumber)) {
    return NextResponse.json({ error: TAX_NUMBER_ERROR }, { status: 400 });
  }

  const botCheck = detectBot({
    honeypot: (body as { website?: unknown }).website,
    formStartedAt: (body as { form_started_at?: unknown }).form_started_at,
    textFields: [salonName, fullName],
    email: typeof email === "string" ? email : null,
  });
  if (botCheck.bot) {
    console.warn("[bot-guard] kayıt reddedildi:", botCheck.reason, clientIp(req));
    // Tek kullanımlık e-posta için açık mesaj verilir (kullanıcı düzeltebilir);
    // diğer sinyallerde muğlak kalınır ki bot neyi düzelteceğini öğrenmesin.
    return NextResponse.json(
      {
        error:
          botCheck.reason === "disposable_email"
            ? "Geçici/tek kullanımlık e-posta adresleriyle kayıt olunamıyor. Lütfen kalıcı bir e-posta adresi kullanın."
            : BOT_REJECTION_MESSAGE,
      },
      { status: 400 }
    );
  }
  const safeLocale = locale && VALID_LOCALES.has(locale) ? locale : "tr";
  const orgTimezone = safeTimezone(timezone);

  if (!email || !password || !salonName || !fullName) {
    return NextResponse.json({ error: "Eksik alanlar" }, { status: 400 });
  }

  if (!kvkkConsent) {
    return NextResponse.json({ error: "KVKK Aydınlatma Metni'ni kabul etmeniz zorunludur." }, { status: 400 });
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Geçersiz e-posta adresi." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Şifre en az 8 karakter olmalı." }, { status: 400 });
  }
  if (salonName.trim().length < 2 || salonName.length > 60) {
    return NextResponse.json({ error: "İşletme adı 2-60 karakter olmalı." }, { status: 400 });
  }
  const safeBusinessType = VALID_BUSINESS_TYPES.has(businessType) ? businessType : "kuafor";

  // Use admin client (service role) — bypasses email confirmation
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Kalıcı kayıt sınırı. Yukarıdaki hız sınırı bellekte tutulur ve serverless
  // örnekleri arasında paylaşılmaz; bu kontrol veritabanına bakar, dolayısıyla
  // örnek değiştirerek atlatılamaz. organizations.signup_ip kolonu için bkz.
  // 20260817_public_data_lockdown.sql. Kolon henüz uygulanmamışsa sorgu hata
  // verir — bu durumda kayıt akışı ENGELLENMEZ, sadece bu ek katman devre dışı
  // kalır (mevcut hız sınırı ve bot kontrolleri çalışmaya devam eder).
  const signupIp = clientIp(req);
  if (signupIp !== "unknown") {
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: ipCountErr } = await admin
      .from("organizations")
      .select("id", { count: "exact", head: true })
      .eq("signup_ip", signupIp)
      .gte("created_at", dayAgo);
    if (!ipCountErr && count !== null && count >= 3) {
      return NextResponse.json(
        { error: "Bu ağdan son 24 saatte çok fazla işletme hesabı açıldı. Lütfen info@bysirius.com ile iletişime geçin." },
        { status: 429 }
      );
    }
  }

  // Daha önce açılıp denemesi dolmuş bir işletme (e-posta VEYA telefon) →
  // yeni hesap açtırmak yerine giriş + plan seçimine yönlendir.
  const returningMsg = await returningExpiredTrialMessage(admin, email, phone || null);
  if (returningMsg) {
    return NextResponse.json(
      { error: (await isMobileApp()) ? RETURNING_EXPIRED_MSG_NATIVE : returningMsg, code: "returning_expired" },
      { status: 409 },
    );
  }

  // 1. Create user with email already confirmed
  const { data: newUser, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, salon_name: salonName },
  });

  if (createErr) {
    if (createErr.message.includes("already registered")) {
      // E-posta kayıtlı ama denemesi dolmamış (yukarıdaki kontrol geçti) →
      // aktif/süren bir hesap; giriş yapması gerekiyor.
      return NextResponse.json(
        { error: "Bu e-posta ile zaten bir hesabınız var. Lütfen giriş yapın.", code: "already_registered" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: createErr.message }, { status: 400 });
  }

  const userId = newUser.user.id;

  // 2. Create organization
  const slug = slugify(salonName) + "-" + Math.random().toString(36).slice(2, 6);
  const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const orgPayload = {
    slug,
    name: salonName,
    type: safeBusinessType,
    phone: phone || null,
    // Kayıtta verilen telefon varsayılan WhatsApp bildirim numarasıdır (kanal varsayılan açık).
    whatsapp_number: phone || null,
    email,
    plan: "trial",
    subscription_status: "active",
    trial_ends_at: trialEndsAt,
    // Deneme = Pro seviyesi: personel/randevu sınırsız (bkz. lib/entitlements)
    ...TRIAL_PLAN_LIMITS,
    locale: safeLocale,
    timezone: orgTimezone,
    // Çoğu işletme sahibi internet/sosyal medyadan gelen randevuların otomatik
    // onaylanmasını istemiyor — ilk kayıtta kapalı, dileyen ayarlardan açar.
    has_auto_booking: false,
    // WhatsApp hatırlatma: 2 saat + 1 gün önce, varsayılan işaretli.
    wa_reminder_offsets_hours: [2, 24],
    // Randevu dilimi: tüm sektörlerde ilk kayıtta 30 dk (kullanıcı Ayarlar'dan
    // değiştirebilir). Yalnızca YENİ kayıtlar — mevcut işletmelere dokunulmaz.
    settings_json: { booking_slot_minutes: 30 },
  };

  // signup_ip ve tax_number kolonları henüz uygulanmamış olabilir (migration
  // sırası) — bu durumda insert 42703 ile döner ve bu kolonlar olmadan yeniden
  // denenir. Kayıt akışı bir güvenlik/alan eklemesi yüzünden asla kırılmamalı.
  let { data: org, error: orgErr } = await admin
    .from("organizations")
    .insert({
      ...orgPayload,
      signup_ip: signupIp === "unknown" ? null : signupIp,
      tax_number: taxNumber || null,
    })
    .select("id")
    .single();

  if (orgErr) {
    ({ data: org, error: orgErr } = await admin
      .from("organizations")
      .insert(orgPayload)
      .select("id")
      .single());
  }

  if (orgErr || !org) {
    // Clean up user
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json({ error: "İşletme oluşturulamadı." }, { status: 500 });
  }

  // 3. Create org_member + staff record
  const now = new Date().toISOString();

  await admin.from("org_members").insert({
    org_id: org.id,
    user_id: userId,
    role: "owner",
    kvkk_consent: true,
    kvkk_consent_at: now,
    marketing_consent: marketingConsent === true,
    marketing_consent_at: marketingConsent === true ? now : null,
  });

  await admin.from("staff").insert({ org_id: org.id, full_name: fullName, role: "Salon Sahibi", is_active: true });

  // 3b. Hizmet listesini iş türüne göre otomatik doldur — işletme sahibi sıfırdan
  // eklemek yerine dolu bir listeyle başlar, istemediklerini kaldırabilir.
  // Hizmet adları kayıt sırasında seçili dilde yazılır (bkz. services/catalog-i18n).
  await seedDefaultServices(admin, org.id, safeBusinessType, safeLocale);

  // 4. Send welcome email via Resend (fire-and-forget, ortak şablon)
  const platform = await getMobileAppPlatform();
  const brand = platform === "ios" ? "siriusplan" : platform === "android" ? "siriplan" : undefined;
  sendWelcomeEmail({ to: email, salonName, ownerName: fullName, brand }).catch(() => {});

  // 5. Platform admine yeni kayıt bildirimi (fire-and-forget)
  notifyAdminNewSignup({ salonName, ownerName: fullName, email, phone, businessType: safeBusinessType }).catch(() => {});

  // 6. Yeni kullanıcıya hoş geldin WhatsApp'ı (indirme/sunum/kılavuz + kurulum desteği)
  sendOnboardingWaAfter(phone, "hosgeldin", { owner_name: fullName.split(" ")[0], business_name: salonName }, safeLocale);

  // 7. 5651 trafik bilgisi kaydı (hata kaydı engellemez)
  await logAccess({ req, event: "signup", userId, orgId: org.id });

  return NextResponse.json({ success: true });
}
