# Kişisel Veri Saklama ve İmha Politikası (özet)

Son güncelleme: 13 Aralık 2026 · Durum: **taslak, avukat teyidi bekliyor**

SiriPlan'da (BY Sirius Group Ai and Technology Co Ltd.) hangi verinin ne kadar
tutulduğunu ve nasıl silindiğini tek yerde toplar. KVKK'da asgari süre yoktur; amaç
bitince veri silinir/anonimleştirilir. Aşağıdaki kayıtlar ise **özel kanunlar gereği
asgari süreyle** tutulur.

## 1. Yasal asgari süreli kayıtlar

| Kayıt | Dayanak | Süre | Nerede | Nasıl silinir |
|---|---|---|---|---|
| Giriş/kayıt trafik bilgisi (IP, zaman, tarayıcı) | 5651 s. Kanun, Yer Sağlayıcı Yönetmeliği (1–2 yıl) | 2 yıl | `access_logs` | `purge_legal_retention()`, günlük cron `/api/cron/purge-ephemeral` |
| Mesafeli satış onayı (abonelik, ek paket, SMS/WA paketi) | Mesafeli Sözleşmeler Yönetmeliği | 3 yıl | `legal_records` (audit_logs'tan tetikleyiciyle kopya) | `retain_until` geçince aynı fonksiyon |
| Fatura/ödeme kayıtları | VUK md. 253 (5 yıl), TTK md. 82 (10 yıl) | 10 yıl | Stripe + muhasebe | Stripe/muhasebe tarafında |
| Ticari ileti onay/ret kayıtları (salonların müşterileri) | 6563 s. Kanun, ETK Yönetmeliği (ret sonrası 3 yıl) | Salon hesabı süresince | `customer_consents` | Salon veri sorumlusudur; SiriPlan veri işleyendir |

`access_logs` ve `legal_records` tablolarında yabancı anahtar yoktur, kullanıcı/işletme
silinse de süre boyunca kalır. RLS açıktır, policy yoktur: yalnızca service role erişir,
kiracılar göremez.

## 2. Diğer veriler

- **Salon müşteri/randevu verisi:** salon hesabı süresince. Hesap silmede kişisel
  tanımlayıcılar anonimleştirilir (`/api/account/delete`), mali geçmiş anonim kalır.
- **Mini Lite:** randevular tamamlanınca/iptalde ya da en geç 24 saatte silinir; müşteri
  ve onay kaydı hiç tutulmaz (`20261018_mini_lite_ephemeral.sql`).
- **audit_logs (KVKK denetim izi):** işletme kaydı süresince. Kullanıcı silinince
  `user_id` boşaltılır (ON DELETE SET NULL), kayıt kalır.
- **Supabase yedekleri:** Pro planda 7 gün döner; Supabase platform logları 7 gün.
  Bu süreler yasal kayıtlar için kullanılmaz, yasal kayıtlar yukarıdaki tablolardadır.

## 3. Açık konular (hukuki teyit)

1. 5651'in UK merkezli şirkete uygulanma kapsamı (Türkiye'deki kullanıcılara hizmet).
2. Yurt dışı yerleşik veri sorumlusu olarak **VERBİS kaydı ve Türkiye temsilcisi** gerekliliği.
3. Bu politikanın tam metni (KVKK Silme Yönetmeliği formatı) gerekiyor mu.
