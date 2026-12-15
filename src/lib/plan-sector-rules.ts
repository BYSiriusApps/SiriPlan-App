/**
 * Plan / işletme kategorisi kuralları (istemci ve sunucuda ortak, saf modül).
 *
 * Mini Lite (`lite`) kayıt tutmayan plandır: randevu bitince veri silinir. Sağlık
 * alanındaki işletmeler (diyetisyen, doktor, diş kliniği) danışan/hasta kaydını
 * saklamakla yükümlü olabileceği için bu kategoriler Mini Lite'ı SEÇEMEZ
 * (karar: 15 Ara 2026). Kural yalnızca yeni seçimi engeller; hâlihazırda Mini
 * Lite'ta olan işletmenin planına dokunulmaz.
 *
 * `dis_klinigi` ve `doktor` henüz kayıt ekranında seçilebilir kategori değil;
 * eklendiklerinde kural kendiliğinden uygulanır.
 */
export const RECORD_KEEPING_BUSINESS_TYPES = ["diyetisyen", "dis_klinigi", "doktor"] as const;

export const SECTOR_PLAN_BLOCKED_CODE = "PLAN_NOT_ALLOWED_FOR_SECTOR";

export const SECTOR_PLAN_BLOCKED_MESSAGE =
  "Mini Lite, diyetisyen, doktor ve diş kliniği gibi sağlık alanındaki işletmeler için kullanılamaz; bu işletmelerin danışan/hasta kayıtlarını saklaması gerekir. Lütfen Mini veya üstü bir plan seçin.";

export function isRecordKeepingBusinessType(type: string | null | undefined): boolean {
  return !!type && (RECORD_KEEPING_BUSINESS_TYPES as readonly string[]).includes(type);
}

/** Bu kategorideki işletme bu planı SEÇEMEZ mi? (plan = hedef plan, type = org.type) */
export function isPlanBlockedForBusinessType(plan: string | null | undefined, type: string | null | undefined): boolean {
  return plan === "lite" && isRecordKeepingBusinessType(type);
}
