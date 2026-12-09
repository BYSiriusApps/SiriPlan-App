import { toWhatsAppNumber } from "@/lib/phone";
import { getWaLine, postWaMessage } from "@/lib/wa-line";
import { WA_INTERNAL_TEMPLATES, type WaInternalPurpose } from "@/lib/wa-templates/internal-registry";

/**
 * Personele/sahibe Meta onaylı ŞABLON mesajıyla bildirim göndermeyi dener.
 *
 * Serbest metnin aksine (bkz. whatsapp-notify.ts) şablon mesajları 24 saatlik
 * "müşteri hizmetleri penceresi" kısıtına takılmaz — bu yüzden güvenilir
 * personel/sahip bildirimi için asıl hedef budur. Meta'da henüz onaylı
 * şablon yoksa (metaName boş) veya gönderim reddedilirse `false` döner;
 * çağıran taraf bu durumda serbest-metin yoluna düşmelidir.
 */
/**
 * `locale` "en" ise ve İngilizce şablon onaylıysa önce o denenir; onaysız/
 * reddedilirse (Meta henüz onaylamadıysa) otomatik olarak Türkçe şablona
 * düşülür — bu da başarısız olursa çağıran taraf (notify.ts → dispatchWhatsApp)
 * serbest metne düşer. Yani üç kademeli, hiçbir aşama diğerini KIRMAZ: EN
 * şablon → TR şablon → serbest metin.
 */
export async function sendInternalTemplate(
  toNumber: string,
  purpose: WaInternalPurpose,
  params: Record<string, string>,
  locale: string = "tr"
): Promise<boolean> {
  const def = WA_INTERNAL_TEMPLATES[purpose];

  // SiriPlan utility hattı (sağlayıcı: meta | 360dialog — bkz. lib/wa-line.ts).
  const waLine = getWaLine("utility");
  const to = toWhatsAppNumber(toNumber);
  if (!waLine || !to) return false;

  const bodyParameters = def.bodyParamOrder.map((key) => {
    const cleaned = (params[key] ?? "").replace(/\s+/g, " ").trim();
    return { type: "text", text: cleaned || "-" };
  });

  async function attempt(name: string, languageCode: string): Promise<boolean> {
    try {
      const res = await postWaMessage(waLine!, {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name,
          language: { code: languageCode },
          components: [{ type: "body", parameters: bodyParameters }],
        },
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error(
          `[wa-templates/internal] Meta API hatası — purpose=${purpose} template=${name} to=${to} status=${res.status} detail=${errText}`
        );
        return false;
      }
      return true;
    } catch (e) {
      console.error(`[wa-templates/internal] ağ hatası — purpose=${purpose} to=${to}`, e);
      return false;
    }
  }

  // Onboarding (hoş geldin / deneme hatırlatma) ve WA kota bildirimi şablonları 6 dilde ayrı onaylandı: de/es için
  // WA_TEMPLATES_DE_ES bayrağı gerekmez ve yabancı kullanıcıya Türkçe şablon ASLA düşmez.
  const isOnboarding =
    purpose === "hosgeldin" ||
    purpose === "deneme_2gun" ||
    purpose === "deneme_bitti" ||
    purpose === "wa_kota_uyari" ||
    purpose === "wa_kota_doldu" ||
    purpose === "wa_paket_bitti" ||
    purpose === "odeme_basarisiz";
  const deEsLive = isOnboarding || process.env.WA_TEMPLATES_DE_ES === "1";
  if (deEsLive && locale === "de" && def.metaNameDe) {
    if (await attempt(def.metaNameDe, "de")) return true;
  }
  if (deEsLive && locale === "es" && def.metaNameEs) {
    if (await attempt(def.metaNameEs, "es")) return true;
  }
  if ((locale === "en" || locale === "de" || locale === "es") && def.metaNameEn) {
    if (await attempt(def.metaNameEn, "en")) return true;
  }
  if (locale === "ru" && def.metaNameRu) {
    if (await attempt(def.metaNameRu, "ru")) return true;
  }
  if (locale === "ar" && def.metaNameAr) {
    if (await attempt(def.metaNameAr, "ar")) return true;
  }
  if (isOnboarding && locale !== "tr") return false;
  if (!def.metaName) return false;
  return attempt(def.metaName, "tr");
}
