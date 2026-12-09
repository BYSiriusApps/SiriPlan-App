/**
 * Personel/sahibe giden bildirimler (yeni randevu/talep/kritik stok) için
 * Meta onaylı şablon kayıt defteri — MÜŞTERİYE giden şablonlardan
 * (registry.ts, WaPurpose) kasıtlı olarak AYRI:
 *
 *   - Parametreleri farklı (customer_name yerine service_name/staff_name da
 *     var), Ayarlar sayfasındaki stil seçicilere hiç girmiyor.
 *   - Müşteri şablonlarının aksine bunlar serbest metnin YEDEĞİ: Meta'da
 *     onaylı bir metaName yoksa `sendInternalTemplate` `false` döner ve
 *     çağıran taraf (notify.ts) otomatik olarak eski serbest-metin yoluna
 *     (whatsapp-notify.ts → yalnızca son 24 saatte yazışılmışsa teslim
 *     olur) düşer — davranış KIRILMAZ, yalnızca template onaylanınca
 *     iyileşir.
 *
 * Meta onayı alındığında yapılacak TEK şey: aşağıdaki metaName alanını
 * gerçek şablon adıyla doldurmak. Submit edilecek örnek gövde metinleri
 * için docs/GELISTIRME-LISTESI.md içindeki "WhatsApp personel bildirimi"
 * maddesine bakın.
 */

export type WaInternalPurpose =
  | "yeni_randevu"
  | "yeni_talep"
  | "kritik_stok"
  | "hosgeldin"
  | "deneme_2gun"
  | "deneme_bitti"
  | "wa_kota_uyari"
  | "wa_kota_doldu"
  | "wa_paket_bitti"
  | "odeme_basarisiz";

export interface WaInternalTemplateDef {
  purpose: WaInternalPurpose;
  /** Meta Business Manager'da onaylanan gerçek şablon adı (tr). Onaylanana kadar null. */
  metaName: string | null;
  /** İngilizce (en) karşılığı — tercih edilen dil "en" ise önce bu denenir,
   *  onaysız/başarısız olursa `metaName`e (tr) düşülür (bkz. internal-send.ts). */
  metaNameEn: string | null;
  /** Rusça (ru) karşılığı — Meta onayı bekleniyorsa null. */
  metaNameRu?: string | null;
  /** Arapça (ar) karşılığı — Meta onayı bekleniyorsa null. */
  metaNameAr?: string | null;
  /** Almanca/İspanyolca — WA_TEMPLATES_DE_ES=1 olmadan denenmez. */
  metaNameDe?: string | null;
  metaNameEs?: string | null;
  /** {{1}}..{{n}} sırasıyla gövde parametrelerinin kaynak anahtarları. */
  bodyParamOrder: string[];
}

export const WA_INTERNAL_TEMPLATES: Record<WaInternalPurpose, WaInternalTemplateDef> = {
  yeni_randevu: {
    purpose: "yeni_randevu",
    metaName: "personel_yeni_randevu",
    metaNameEn: "staff_new_appointment",
    metaNameRu: "staff_new_appointment_ru",
    metaNameAr: "staff_new_appointment_ar",
    metaNameDe: "staff_new_appointment_de",
    metaNameEs: "staff_new_appointment_es",
    bodyParamOrder: ["business_name", "customer_name", "service_name", "staff_name", "date", "time"],
  },
  yeni_talep: {
    purpose: "yeni_talep",
    metaName: "personel_yeni_talep",
    metaNameEn: "staff_new_request",
    metaNameRu: "staff_new_request_ru",
    metaNameAr: "staff_new_request_ar",
    metaNameDe: "staff_new_request_de",
    metaNameEs: "staff_new_request_es",
    bodyParamOrder: ["business_name", "customer_name", "service_name", "staff_name", "date", "time"],
  },
  kritik_stok: {
    purpose: "kritik_stok",
    // 30 Eyl: Meta'daki personel_kritik_stok (TR) ve staff_low_stock_alert (EN)
    // şablonları silindi → null. Kritik stok bildirimi Telegram + serbest metin
    // yedeğiyle gitmeye devam eder (bkz. dosya başı notu). Yeni şablon
    // onaylanırsa adları buraya yazmak yeterli.
    metaName: null,
    metaNameEn: null,
    bodyParamOrder: ["business_name", "item_name", "current_stock", "unit"],
  },
  // Yeni kayıt / deneme hatırlatma mesajları (işletme sahibine, SiriPlan utility hattından).
  // Meta gövde metinleri: docs/WA-ONBOARDING-SABLONLARI.md. Onaylanana kadar gönderim
  // sessizce başarısız olur (hiçbir akış bozulmaz). Yalnızca TR; diğer diller onaylanınca
  // metaNameEn/Ru/Ar/De/Es doldurulur (onboarding-send.ts dili olmayan şablona TR düşürmez).
  hosgeldin: {
    purpose: "hosgeldin",
    metaName: "siriplan_hosgeldin_v1",
    metaNameEn: "siriplan_hosgeldin_v1_en",
    metaNameRu: "siriplan_hosgeldin_v1_ru",
    metaNameAr: "siriplan_hosgeldin_v1_ar",
    metaNameDe: "siriplan_hosgeldin_v1_de",
    metaNameEs: "siriplan_hosgeldin_v1_es",
    bodyParamOrder: ["owner_name", "business_name"],
  },
  deneme_2gun: {
    purpose: "deneme_2gun",
    metaName: "siriplan_deneme_2gun_v1",
    metaNameEn: "siriplan_deneme_2gun_v1_en",
    metaNameRu: "siriplan_deneme_2gun_v1_ru",
    metaNameAr: "siriplan_deneme_2gun_v1_ar",
    metaNameDe: "siriplan_deneme_2gun_v1_de",
    metaNameEs: "siriplan_deneme_2gun_v1_es",
    bodyParamOrder: ["business_name", "end_date"],
  },
  deneme_bitti: {
    purpose: "deneme_bitti",
    metaName: "siriplan_deneme_bitti_v1",
    metaNameEn: "siriplan_deneme_bitti_v1_en",
    metaNameRu: "siriplan_deneme_bitti_v1_ru",
    metaNameAr: "siriplan_deneme_bitti_v1_ar",
    metaNameDe: "siriplan_deneme_bitti_v1_de",
    metaNameEs: "siriplan_deneme_bitti_v1_es",
    bodyParamOrder: ["business_name"],
  },
  // WhatsApp mesaj kotası bildirimleri (işletme sahibine, SiriPlan utility hattından). Yalnızca TR
  // (plan-limit-notify.ts yalnızca organizasyon dili "tr" iken dener; diğer diller Telegram/serbest
  // metin/push ile devam eder). Gövde metinleri: docs/WA-ONBOARDING-SABLONLARI.md. Onaylanmadıysa
  // gönderim sessizce başarısız olur ve eski serbest metin yoluna düşülür.
  wa_kota_uyari: {
    purpose: "wa_kota_uyari",
    metaName: "siriplan_wa_kota_uyari_v1",
    metaNameEn: "siriplan_wa_kota_uyari_v1_en",
    metaNameRu: "siriplan_wa_kota_uyari_v1_ru",
    metaNameAr: "siriplan_wa_kota_uyari_v1_ar",
    metaNameDe: "siriplan_wa_kota_uyari_v1_de",
    metaNameEs: "siriplan_wa_kota_uyari_v1_es",
    bodyParamOrder: ["business_name", "used", "limit"],
  },
  wa_kota_doldu: {
    purpose: "wa_kota_doldu",
    metaName: "siriplan_wa_kota_doldu_v1",
    metaNameEn: "siriplan_wa_kota_doldu_v1_en",
    metaNameRu: "siriplan_wa_kota_doldu_v1_ru",
    metaNameAr: "siriplan_wa_kota_doldu_v1_ar",
    metaNameDe: "siriplan_wa_kota_doldu_v1_de",
    metaNameEs: "siriplan_wa_kota_doldu_v1_es",
    bodyParamOrder: ["business_name", "used", "limit"],
  },
  wa_paket_bitti: {
    purpose: "wa_paket_bitti",
    metaName: "siriplan_wa_paket_bitti_v1",
    metaNameEn: "siriplan_wa_paket_bitti_v1_en",
    metaNameRu: "siriplan_wa_paket_bitti_v1_ru",
    metaNameAr: "siriplan_wa_paket_bitti_v1_ar",
    metaNameDe: "siriplan_wa_paket_bitti_v1_de",
    metaNameEs: "siriplan_wa_paket_bitti_v1_es",
    bodyParamOrder: ["business_name", "used", "limit"],
  },
  // Abonelik ödemesi alınamadı (Stripe invoice.payment_failed → api/webhooks/stripe). İşletme sahibine,
  // SiriPlan utility hattından; uygulama dışı iletişim olduğu için siriplan.com linki içerir (mağaza
  // kuralları uygulama İÇİ yönlendirmeyi kısıtlar). Metinler: docs/WA-ONBOARDING-SABLONLARI.md.
  odeme_basarisiz: {
    purpose: "odeme_basarisiz",
    metaName: "siriplan_odeme_basarisiz_v1",
    metaNameEn: "siriplan_odeme_basarisiz_v1_en",
    metaNameRu: "siriplan_odeme_basarisiz_v1_ru",
    metaNameAr: "siriplan_odeme_basarisiz_v1_ar",
    metaNameDe: "siriplan_odeme_basarisiz_v1_de",
    metaNameEs: "siriplan_odeme_basarisiz_v1_es",
    bodyParamOrder: ["business_name"],
  },
};
