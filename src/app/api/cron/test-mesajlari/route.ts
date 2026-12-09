import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/webhook-signature";
import { sendOnboardingWa } from "@/lib/wa-templates/onboarding-send";
import { sendInternalTemplate } from "@/lib/wa-templates/internal-send";
import { sendAdminTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";
export const maxDuration = 60;

// Periyodik canlı mesaj testi (CLAUDE.md "Periyodik canlı mesaj testi"). Her 3 günde bir
// çalışır, dönüşümlü 3 dilde şablon mesajlarını SABİT test numaralarına gönderir ve bir
// şablon başarısız olursa platform admine Telegram uyarısı atar.
// GÜVENLİK: veritabanına HİÇ dokunmaz, müşteri/kiracı verisi okumaz; numaralar sabittir
// (yalnızca bizim test numaraları) — başka bir numaraya gönderim mümkün değildir.
const OWNER_TEST = "05553287509";
const STAFF_TEST = "05355032634";
const LANGS = ["tr", "en", "ru", "ar", "de", "es"];
const BIZ = "Sirius Demo Güzellik Salonu";

export async function GET(req: NextRequest) {
  if (!isCronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const round = Math.floor(Date.now() / (3 * 86400000));
  const langs = [0, 1, 2].map((i) => LANGS[(round * 3 + i) % LANGS.length]);
  const results: Record<string, boolean> = {};

  for (const loc of langs) {
    results[`${loc}/hosgeldin`] = await sendOnboardingWa(OWNER_TEST, "hosgeldin", { owner_name: "Test", business_name: BIZ }, loc);
    results[`${loc}/deneme_2gun`] = await sendOnboardingWa(OWNER_TEST, "deneme_2gun", { business_name: BIZ, end_date: "-" }, loc);
    results[`${loc}/deneme_bitti`] = await sendOnboardingWa(OWNER_TEST, "deneme_bitti", { business_name: BIZ }, loc);
    results[`${loc}/odeme_basarisiz`] = await sendOnboardingWa(OWNER_TEST, "odeme_basarisiz", { business_name: BIZ }, loc);
    const q = { business_name: BIZ, used: "320", limit: "400" };
    results[`${loc}/kota_uyari`] = await sendInternalTemplate(OWNER_TEST, "wa_kota_uyari", q, loc);
    results[`${loc}/kota_doldu`] = await sendInternalTemplate(OWNER_TEST, "wa_kota_doldu", { ...q, used: "400" }, loc);
    results[`${loc}/paket_bitti`] = await sendInternalTemplate(OWNER_TEST, "wa_paket_bitti", { ...q, used: "400" }, loc);
    const appt = { business_name: BIZ, customer_name: "Test Müşteri", service_name: "Saç Kesimi", staff_name: "Elif Demir", date: "10.12.2026", time: "14:00" };
    results[`${loc}/personel_yeni_randevu`] = await sendInternalTemplate(STAFF_TEST, "yeni_randevu", appt, loc);
    results[`${loc}/personel_yeni_talep`] = await sendInternalTemplate(STAFF_TEST, "yeni_talep", appt, loc);
  }

  const failed = Object.entries(results).filter(([, ok]) => !ok).map(([k]) => k);
  if (failed.length > 0) {
    await sendAdminTelegramMessage(
      `⚠️ <b>Periyodik WhatsApp testi: ${failed.length}/${Object.keys(results).length} başarısız</b>\n` +
        `Diller: ${langs.join(", ")}\n${failed.join(", ")}`
    ).catch(() => {});
  }
  return NextResponse.json({ langs, sent: Object.keys(results).length - failed.length, failed });
}
