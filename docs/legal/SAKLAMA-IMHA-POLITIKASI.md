# Kişisel Veri Saklama ve İmha Politikası (özet)

Son güncelleme: 13 Aralık 2026 · Durum: **taslak, avukat teyidi bekliyor**

SiriPlan'da (BY Sirius Group Ai and Technology Co Ltd.) hangi verinin ne kadar
tutulduğunu ve nasıl silindiğini tek yerde toplar. KVKK'da asgari süre yoktur; amaç
bitince veri silinir/anonimleştirilir. Özel kanunların asgari süre koyduğu kayıtlar ise
o süre boyunca tutulur.

İki rol ayrımı esastır:

| Veri | Veri sorumlusu | SiriPlan'ın rolü | Saklama yükümlülüğü kimde |
|---|---|---|---|
| Salon sahibi/personel hesabı, abonelik, ödeme, satın alma onayı, giriş kayıtları | **SiriPlan** | Veri sorumlusu | **SiriPlan** (§1) |
| Salonun müşterileri, randevular, kampanya izinleri | **Salon** | Veri işleyen (salon adına, talimatıyla) | **Salon** (§2) |

## 1. SiriPlan'ın sakladıkları (zorunlu, plandan bağımsız)

Bu kayıtlar 5651'in UK şirkete uygulanıp uygulanmadığından bağımsız olarak tutulur
(karar: 13 Ara 2026). Mini Lite dahil hiçbir planda silinmez; hesap silinse de süre
dolana kadar kalır.

| Kayıt | Dayanak | Süre | Nerede | Nasıl silinir |
|---|---|---|---|---|
| Giriş/kayıt trafik bilgisi (IP, zaman, tarayıcı) | 5651 s. Kanun, Yer Sağlayıcı Yönetmeliği (1–2 yıl) | 2 yıl | `access_logs` | `purge_legal_retention()`, günlük cron `/api/cron/purge-ephemeral` |
| Mesafeli satış onayı (abonelik, ek paket, SMS/WA paketi) | Mesafeli Sözleşmeler Yönetmeliği | 3 yıl | `legal_records` (audit_logs'tan tetikleyiciyle kopya) | `retain_until` geçince aynı fonksiyon |
| Fatura/ödeme kayıtları | VUK md. 253 (5 yıl), TTK md. 82 (10 yıl) | 10 yıl | Stripe + muhasebe | Stripe/muhasebe tarafında |
| audit_logs (KVKK denetim izi) | KVKK md. 12 (veri güvenliği) | işletme kaydı süresince | `audit_logs` | Kullanıcı silinince `user_id` boşaltılır (ON DELETE SET NULL), kayıt kalır |

`access_logs` ve `legal_records` tablolarında yabancı anahtar yoktur, kullanıcı/işletme
silinse de süre boyunca kalır. RLS açıktır, policy yoktur: yalnızca service role erişir,
kiracılar göremez.

## 2. Salonun sorumluluğundakiler (SiriPlan için saklama zorunlu değil)

- **Müşteri ve randevu verisi:** Randevu kaydı için kanunda asgari saklama süresi yok.
  SiriPlan bunları salon hesabı süresince tutar. Hesap silmede kişisel tanımlayıcılar
  anonimleştirilir (`/api/account/delete`), mali geçmiş anonim kalır.
- **Mini Lite:** randevular tamamlanınca/iptalde ya da en geç 24 saatte silinir; müşteri
  ve onay kaydı hiç tutulmaz (`20261018_mini_lite_ephemeral.sql`). Bu KVKK'nın "amaç
  bitince sil" ilkesine uygundur; yasal bir sakınca yoktur.
- **Salonun vergi/muhasebe kayıtları** (müşteriye kesilen fiş/fatura): salonun kendi
  yükümlülüğü. SiriPlan salonun muhasebe sistemi değildir.
- **Hatırlatma/onay/iptal mesajları:** ticari elektronik ileti değildir (işlemsel
  bildirim); izin kaydı gerekmez.
- **Kampanya izin/ret kayıtları** (`customer_consents`): kampanyalar salonun kendi
  tanımladığı numaradan gider, gönderen ve izin almakla yükümlü olan salondur (6563 s.
  Kanun, ETK Yönetmeliği: ret sonrası 3 yıl). SiriPlan bu kayıtları salon hesabı
  süresince tutar; hesap silinmeden önce salona dışa aktarma imkânı sunar ki salon kendi
  yükümlülüğünü yerine getirebilsin. Mini Lite'ta müşteri kaydı ve kampanya olmadığı
  için bu kayıt hiç oluşmaz.
- **Sağlık hizmeti veren işletmeler** (doktorlu estetik merkezi, klinik): hasta kaydı
  saklama kuralları ayrıdır, salonlar kapsam dışıdır. Böyle bir müşteri gelirse ayrıca
  değerlendirilmeli.

## 3. Diğer

- **Supabase yedekleri:** Pro planda 7 gün döner; Supabase platform logları 7 gün.
  Bu süreler yasal kayıtlar için kullanılmaz, yasal kayıtlar §1'deki tablolardadır.

## 4. Yapılacaklar

1. **Mini Lite koşullarına cümle** (avukat teyidiyle): "Randevu kayıtları tutulmaz;
   vergi/muhasebe kayıtlarınızı ayrıca tutmak sizin sorumluluğunuzdadır."
2. **Hesap silmede kampanya izin kayıtlarının dışa aktarımı:** silme onay ekranında
   salona hatırlatma + CSV indirme.

## 5. Açık konular (hukuki teyit)

1. 5651'in UK merkezli şirkete uygulanma kapsamı (Türkiye'deki kullanıcılara hizmet).
   Kayıtlar sonuçtan bağımsız tutuluyor.
2. Yurt dışı yerleşik veri sorumlusu olarak **VERBİS kaydı ve Türkiye temsilcisi** gerekliliği.
3. Bu politikanın tam metni (KVKK Silme Yönetmeliği formatı) gerekiyor mu.
4. SiriPlan kampanya mesajlarını salon numarasından teknik olarak gönderdiği için ETK
   anlamında "aracı hizmet sağlayıcı" sayılır mı? Sayılırsa gönderim öncesi İYS
   kontrolü yükümlülüğü doğabilir (saklama yükümlülüğü değil).
