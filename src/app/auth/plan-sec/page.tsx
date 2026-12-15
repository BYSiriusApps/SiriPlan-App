"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2, Zap, Building2, Sparkles, AlertTriangle, Mail, Phone, ArrowLeft, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { isMobileAppUserAgent, hasMobileAppCookie } from "@/lib/mobile-app-shared";
import { formatPrice, DEFAULT_PRICING, type PricingCurrency } from "@/lib/pricing";
import { useTranslations } from "next-intl";
import { PurchaseConsent, EMPTY_CONSENT, isConsentComplete, type PurchaseConsentValue } from "@/components/legal/PurchaseConsent";
import { tm } from "@/lib/toast-i18n";
import { isPlanBlockedForBusinessType } from "@/lib/plan-sector-rules";

const SUPPORT_EMAIL = "info@bysirius.com";
const SUPPORT_PHONE = "+905355032634";

const PLANS = [
  {
    key: "lite",
    name: "Mini Lite",
    icon: Zap,
    color: "border-teal-200 dark:border-teal-800",
    highlight: "",
    description: "Kayıt tutmak istemeyen tek kişilik işletmeler için",
    features: [
      "1 personel",
      "Ayda 150 randevu",
      "Ayda 300 WhatsApp mesajı (onay + hatırlatma)",
      "Online randevu sayfası",
      "Randevu tamamlanınca veriler otomatik silinir",
    ],
  },
  {
    key: "mini",
    name: "Mini",
    icon: Zap,
    color: "border-sky-200 dark:border-sky-800",
    highlight: "",
    description: "Tek başına çalışan uzmanlar için",
    features: [
      "1 personel",
      "Ayda 200 randevu",
      "Ayda 400 WhatsApp mesajı (onay + hatırlatma)",
      "Online randevu sayfası",
      "Müşteri kaydı",
      "Stok yönetimi (barkodla satış)",
      "Paket / seans takibi",
      "Gelir-gider raporları & KDV hesaplama",
    ],
  },
  {
    key: "starter",
    name: "Starter",
    icon: Zap,
    color: "border-blue-200 dark:border-blue-800",
    highlight: "",
    description: "Küçük işletmeler için ideal başlangıç",
    features: [
      "8 personel",
      "Sınırsız randevu",
      "Online randevu sayfası",
      "Ayda 500 WhatsApp mesajı dahil (onay + hatırlatma)",
      "Müşteri yönetimi",
      "Stok yönetimi (barkodla satış)",
      "Paket / seans takibi",
      "Bekleme listesi",
      "Gelir-gider raporları & KDV hesaplama",
      "Sadakat kartı sistemi",
      "Ayda 1 kampanya",
      "Temel raporlar",
    ],
  },
  {
    key: "pro",
    name: "Pro",
    icon: Sparkles,
    color: "border-primary ring-2 ring-primary",
    highlight: "Çok Satan",
    description: "Büyüyen işletmeler için eksiksiz araç seti",
    features: [
      "Sınırsız personel",
      "Sınırsız randevu",
      "Tüm Starter özellikleri · ayda 1.500 WhatsApp mesajı dahil",
      "Sesli asistan (randevu & stok komutları)",
      "Website modu (özelleştirilebilir randevu sayfası)",
      "PDF rapor export",
      "Sınırsız kampanya",
      "Müşteri skorlama",
      "Gamification (Haftanın Elemanı)",
      "Veri göçü (mevcut sistemden)",
    ],
    proDeltaFrom: 3,
  },
  {
    key: "business",
    name: "Business",
    icon: Building2,
    color: "border-purple-200 dark:border-purple-800",
    highlight: "",
    description: "Zincir ve büyük ölçekli işletmeler için",
    features: [
      "Tüm Pro özellikleri · ayda 3.000 WhatsApp mesajı dahil",
      "5 şubeye kadar",
      "AI asistanı (WA/IG auto-reply)",
      "Öncelikli destek",
      "Özel entegrasyonlar",
    ],
  },
] as const;

export default function PlanSecPage() {
  const tp = useTranslations("panelPages.planSec");
  const [annual, setAnnual] = useState(false);
  const [currency, setCurrency] = useState<PricingCurrency>("TRY");
  const [pricing, setPricing] = useState(DEFAULT_PRICING);
  const [loading, setLoading] = useState<string | null>(null);
  const tConsent = useTranslations("purchaseConsent");
  const [consent, setConsent] = useState<PurchaseConsentValue>(EMPTY_CONSENT);
  const [consentWarn, setConsentWarn] = useState(false);
  const [trialLoading, setTrialLoading] = useState(false);
  // null = bilinmiyor (henüz yüklenmedi), true = deneme aktif, false = süresi dolmuş
  const [trialActive, setTrialActive] = useState<boolean | null>(null);
  const [expired, setExpired] = useState(false);
  // Native mobil uygulama (App Store/Play Store) mağaza kurallarına uymak için
  // fiyat/satın alma arayüzü göstermez — yalnızca client-side'da anlaşılabilir
  // çünkü bu sayfa "use client" (bkz. lib/mobile-app-shared.ts).
  const [mobileApp, setMobileApp] = useState(false);
  // İşletme kategorisi: sağlık alanı (diyetisyen, doktor, diş kliniği) Mini Lite'ı seçemez (sunucu da doğrular).
  const [orgType, setOrgType] = useState<string | null>(null);

  // ?expired=1 — dashboard süresi dolduğu için yönlendirdiyse banner göster
  // (useSearchParams statik prerender'da Suspense istediği için window'dan okunur)
  useEffect(() => {
    setExpired(new URLSearchParams(window.location.search).get("expired") === "1");
    setMobileApp(isMobileAppUserAgent(navigator.userAgent) || hasMobileAppCookie(document.cookie));

    fetch("/api/pricing/currency")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.currency || !data?.plans) return;
        setCurrency(data.currency);
        setPricing({ currency: data.currency, plans: data.plans });
      })
      .catch(() => {
        setCurrency("TRY");
        setPricing(DEFAULT_PRICING);
      });
  }, []);

  // Aktif işletmenin deneme durumunu öğren — "devam et" davranışını belirler
  useEffect(() => {
    fetch("/api/org")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.org) return;
        setOrgType(typeof d.org.type === "string" ? d.org.type : null);
        const paid = d.org.plan !== "trial" && d.org.subscription_status === "active";
        const trialOk =
          d.org.plan === "trial" &&
          d.org.trial_ends_at &&
          new Date(d.org.trial_ends_at) > new Date();
        setTrialActive(paid || trialOk);
      })
      .catch(() => {});
  }, []);

  async function handleSelect(planKey: string) {
    // Mesafeli satış: iki açık onay işaretlenmeden ödeme sayfası açılmaz.
    if (!isConsentComplete(consent)) {
      setConsentWarn(true);
      toast.error(tConsent("missing"));
      document.getElementById("pc-box")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (isPlanBlockedForBusinessType(planKey, orgType)) {
      toast.error(tp("lite_health_blocked"));
      return;
    }
    // Mini Lite: veri randevu bitince silinir — açık onay olmadan ödeme açılmaz (sunucu da doğrular).
    if (planKey === "lite" && !window.confirm(tp("lite_confirm"))) return;
    setLoading(planKey);
    try {
      const post = (extra: Record<string, boolean> = {}) =>
        fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: planKey, annual, consent, ...(planKey === "lite" ? { acknowledge_data_loss: true } : {}), ...extra }),
        });
      let res = await post();
      let data = await res.json();
      // Mini / Mini Lite (1) ve Starter (8) personel sınırı: fazla aktif personel silinmez, ödeme sonrası pasife alınır.
      // Sunucu önce açık onay ister; onaylanırsa aynı istek onayla tekrarlanır (hata ekranı yok).
      if (data?.code === "STAFF_DEACTIVATION_ACK_REQUIRED") {
        if (!window.confirm(tp("staff_deactivate_confirm", { count: Number(data.activeStaffCount) || 2, limit: Number(data.staffLimit) || 1 }))) {
          setLoading(null);
          return;
        }
        res = await post({ acknowledge_staff_deactivation: true });
        data = await res.json();
      }
      if (data.url) {
        window.location.href = data.url;
      } else {
        // Sunucu anlaşılır bir neden döndürdüyse (ör. Mini için personel sınırı,
        // zaten aktif abonelik) onu göster; yoksa genel mesaj.
        toast.error(typeof data?.error === "string" && data.error ? data.error : tp("bir_hata_olustu"));
      }
    } catch {
      toast.error(tm("conn"));
    }
    setLoading(null);
  }

  async function handleTrial() {
    setTrialLoading(true);
    try {
      // Panele dönmeden önce deneme/abonelik durumunu doğrula —
      // süresi dolmuşsa dashboard bizi buraya geri atar (sessiz döngü olurdu).
      const res = await fetch("/api/org");
      if (res.ok) {
        const d = await res.json();
        const paid = d.org?.plan !== "trial" && d.org?.subscription_status === "active";
        const trialOk =
          d.org?.plan === "trial" &&
          d.org?.trial_ends_at &&
          new Date(d.org.trial_ends_at) > new Date();
        if (!paid && !trialOk) {
          toast.error(tm("trialExpired"));
          setTrialLoading(false);
          return;
        }
      }
    } catch {
      // API'ye ulaşılamazsa yine de dene — dashboard kendi kontrolünü yapar
    }
    window.location.href = "/dashboard";
  }

  // Native mobil uygulama: mağaza kurallarına uymak için fiyat, "Satın Al"
  // butonu veya ödeme sayfasına link göstermeyiz. Deneme hâlâ aktifse tek
  // seçenek "ücretsiz denemeye devam et"; deneme dolmuşsa yalnızca destek
  // iletişimi sunulur. (Not: native uygulamada proxy.ts bu rotayı zaten
  // /dashboard'a yönlendirir; burada da tutarlı davranıyoruz.)
  if (mobileApp) {
    const trialEnded = expired || trialActive === false;
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-rose-50 via-background to-fuchsia-50 dark:from-zinc-950 dark:via-background dark:to-purple-950/30">
        <Link
          href="/dashboard"
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {tp("panele_don")}
        </Link>
        <div className="w-full max-w-sm text-center space-y-5">
          <h1 className="text-xl font-bold">
            {trialEnded ? tp("deneme_sureniz_sona_erdi") : tp("14_gun_ucretsiz_deneme")}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {trialEnded
              ? tp("hesabinizi_yeniden_etkinlest")
              : tp("panele_erismeye_hemen_baslay")}
          </p>

          {trialEnded ? (
            <div className="space-y-2.5">
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
              >
                <Phone className="h-4 w-4" />
                {tp("bizi_arayin")}
              </a>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-border font-medium hover:bg-accent transition-colors"
              >
                <Mail className="h-4 w-4" />
                {SUPPORT_EMAIL}
              </a>
            </div>
          ) : (
            <button
              onClick={handleTrial}
              disabled={trialLoading}
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {trialLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {tp("panele_git")}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    // Bu sayfa /auth/* altında, dar (max-w-md) form düzeni için tasarlanmış
    // paylaşılan AuthLayout içine geliyor. 3 sütunlu fiyat kartları o dar
    // kapta sıkışıp üst üste biniyordu; aşağıdaki full-bleed hilesiyle
    // (100vw + ortala) o kabın genişlik sınırından çıkıyoruz.
    <div className="relative left-1/2 w-screen -translate-x-1/2 min-h-screen bg-gradient-to-br from-rose-50 via-background to-fuchsia-50 dark:from-zinc-950 dark:via-background dark:to-purple-950/30 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {tp("panele_don")}
        </Link>
        <div className="text-center mb-10">
          {(expired || trialActive === false) && (
            <div className="max-w-lg mx-auto mb-6 flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 px-4 py-3 text-left">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                <strong>{tp("14_gunluk_ucretsiz_deneme")}</strong> {tp("panele_erismeye_devam_etmek")}
              </p>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 brand-gradient-text">{tp("planinizi_secin")}</h1>
          <p className="text-muted-foreground">
            {expired || trialActive === false
              ? tp("istediginiz_zaman_iptal")
              : tp("14_gun_ucretsiz_deneme_2")}
          </p>
          {trialActive === true && !expired && (
            <p className="mt-3 max-w-xl mx-auto text-sm text-muted-foreground">
              {tp("su_an")} <strong className="text-foreground">{tp("pro_ozelliklerini_denemedesi")}</strong>{tp("asagida_planlari_yan_yana")}
            </p>
          )}

          <div className="inline-flex items-center gap-1 mt-7 p-1 rounded-full border border-border bg-card/80 shadow-sm">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${!annual ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"}`}
            >
              {tp("aylik")}
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${annual ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"}`}
            >
              {tp("yillik")}
              <Badge variant="secondary" className={`text-[10px] ${annual ? "bg-white/20 text-primary-foreground" : ""}`}>{tp("18_tasarruf")}</Badge>
            </button>
          </div>
        </div>

        <div className="max-w-2xl mx-auto mb-8">
          <PurchaseConsent
            value={consent}
            highlight={consentWarn && !isConsentComplete(consent)}
            onChange={(v) => { setConsent(v); if (isConsentComplete(v)) setConsentWarn(false); }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 md:gap-7 mb-10 items-stretch">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const planPricing = pricing.plans[plan.key];
            const price = annual ? formatPrice(Math.round(planPricing.annual / 12), currency) : formatPrice(planPricing.monthly, currency);
            const savings = formatPrice(Math.max(0, planPricing.monthly * 12 - planPricing.annual), currency);
            return (
              <Card
                key={plan.key}
                className={`relative flex flex-col min-w-0 overflow-x-hidden overflow-y-visible ${plan.color} transition-shadow hover:shadow-xl ${plan.highlight ? "md:-translate-y-2 shadow-lg" : ""}`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1 shadow-md whitespace-nowrap">
                      ⭐ {tp("best_seller")}
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4 pt-6">
                  <div className="flex items-center gap-2 mb-1 min-w-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <CardTitle className="text-lg truncate">{plan.name}</CardTitle>
                  </div>
                  <CardDescription className="text-xs leading-relaxed">{tp(`plan_${plan.key}_desc`)}</CardDescription>
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-1 min-w-0">
                    <span className="text-3xl sm:text-4xl lg:text-5xl font-bold tabular-nums tracking-tight break-words">{price}</span>
                    <span className="text-muted-foreground text-sm shrink-0">{tp("ay")}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 h-4">
                    {annual
                      ? tp("yillik_tasarruf_pesin_fatura", { savings })
                      : tp("aylik_faturalanir")}
                  </p>
                </CardHeader>
                <CardContent className="flex flex-col flex-1 space-y-4">
                  <ul className="space-y-2 flex-1">
                    {plan.features.map((f, i) => {
                      const deltaFrom = (plan as { proDeltaFrom?: number }).proDeltaFrom;
                      const isDelta = deltaFrom !== undefined && i >= deltaFrom;
                      const showDivider = deltaFrom !== undefined && i === deltaFrom;
                      return (
                        <div key={f}>
                          {showDivider && (
                            <div className="flex items-center gap-2 pt-2 pb-1">
                              <Sparkles className="h-3.5 w-3.5 text-primary" />
                              <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                                {tp("starter_a_ek_olarak")}
                              </span>
                            </div>
                          )}
                          <li className={`flex items-start gap-2 text-sm ${isDelta ? "font-medium text-primary" : ""}`}>
                            <CheckCircle2 className={`h-4 w-4 mt-0.5 shrink-0 ${isDelta ? "text-primary" : "text-primary/70"}`} />
                            {tp(`plan_${plan.key}_f${i}`)}
                          </li>
                        </div>
                      );
                    })}
                  </ul>
                  <Button
                    className="w-full"
                    size="lg"
                    variant={plan.key === "business" || plan.highlight ? "default" : "outline"}
                    onClick={() => handleSelect(plan.key)}
                    disabled={loading === plan.key || isPlanBlockedForBusinessType(plan.key, orgType)}
                  >
                    {loading === plan.key ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {plan.key === "business" ? tp("hemen_satin_al") : plan.highlight ? tp("hemen_basla") : tp("sec")}
                  </Button>
                  {isPlanBlockedForBusinessType(plan.key, orgType) && (
                    <p className="mt-2 text-xs text-muted-foreground">{tp("lite_health_blocked")}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground mb-3">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> {tp("guvenli_odeme_stripe")}</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /> {tp("aninda_etkinlesir")}</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /> {tp("istediginiz_zaman_iptal")}</span>
        </div>
        {currency === "TRY" && (
          <p className="text-center text-[11px] text-muted-foreground/80 mb-8 max-w-lg mx-auto">
            {tp("odeme_yurt_disinda_kurulu")}
          </p>
        )}

        {trialActive !== false && (
          <div className="text-center">
            <button
              onClick={handleTrial}
              disabled={trialLoading}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors disabled:opacity-50"
            >
              {trialLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {tp("simdilik_ucretsiz_denemeye_d")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
