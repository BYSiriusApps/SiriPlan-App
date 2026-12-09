// Periyodik canlı mesaj testi (CLAUDE.md "2-3 günde bir test" kuralı).
// Yalnızca TEST numaralarına gönderir: sahip 5553287509, personel 5355032634.
// Kullanım:  npx tsx scripts/periyodik-mesaj-testi.mts [dil1,dil2,...]
// Dil verilmezse tarihe göre dönüşümlü seçilir (her turda farklı 3 dil).
import fs from "node:fs";
for (const l of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) process.env[m[1]] ??= m[2].replace(/^"|"$/g, ""); }
const { sendOnboardingWa } = await import("../src/lib/wa-templates/onboarding-send");
const { sendInternalTemplate } = await import("../src/lib/wa-templates/internal-send");

const OWNER = "05553287509";
const STAFF = "05355032634";
const ALL = ["tr", "en", "ru", "ar", "de", "es"];
const arg = process.argv[2];
const day = Math.floor(Date.now() / 86400000);
const langs = arg ? arg.split(",") : [0, 1, 2].map((i) => ALL[(Math.floor(day / 2) * 3 + i) % ALL.length]);
const biz = "Sirius Demo Güzellik Salonu";
const results: Record<string, boolean> = {};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

for (const loc of langs) {
  results[`${loc}/hosgeldin`] = await sendOnboardingWa(OWNER, "hosgeldin", { owner_name: "Test", business_name: biz }, loc);
  results[`${loc}/deneme_2gun`] = await sendOnboardingWa(OWNER, "deneme_2gun", { business_name: biz, end_date: new Date(Date.now() + 2 * 86400000).toLocaleDateString("tr-TR") }, loc);
  results[`${loc}/deneme_bitti`] = await sendOnboardingWa(OWNER, "deneme_bitti", { business_name: biz }, loc);
  results[`${loc}/odeme_basarisiz`] = await sendOnboardingWa(OWNER, "odeme_basarisiz", { business_name: biz }, loc);
  const q = { business_name: biz, used: "320", limit: "400" };
  results[`${loc}/kota_uyari`] = await sendInternalTemplate(OWNER, "wa_kota_uyari", q, loc);
  results[`${loc}/kota_doldu`] = await sendInternalTemplate(OWNER, "wa_kota_doldu", { ...q, used: "400" }, loc);
  results[`${loc}/paket_bitti`] = await sendInternalTemplate(OWNER, "wa_paket_bitti", { ...q, used: "400" }, loc);
  const appt = { business_name: biz, customer_name: "Test Müşteri", service_name: "Saç Kesimi", staff_name: "Elif Demir", date: "10.12.2026", time: "14:00" };
  results[`${loc}/personel_yeni_randevu`] = await sendInternalTemplate(STAFF, "yeni_randevu", appt, loc);
  results[`${loc}/personel_yeni_talep`] = await sendInternalTemplate(STAFF, "yeni_talep", appt, loc);
  await wait(1500);
}
const fail = Object.entries(results).filter(([, v]) => !v).map(([k]) => k);
console.log(`Diller: ${langs.join(",")} | gönderilen: ${Object.keys(results).length - fail.length}/${Object.keys(results).length}`);
if (fail.length) console.log("BAŞARISIZ:", fail.join(", "));
