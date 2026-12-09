@AGENTS.md

# Değişmez kurallar (her görevde geçerli)

Bu depoda yapılan HER değişiklikte, ayrıca hatırlatılmasa bile:

- **Veri sızıntısı yaratma.** Kiracılar (organizasyonlar) arası veri asla
  karışmasın/görünmesin; API/sorgu değişikliklerinde org_id/RLS kapsamını
  daima koru (bkz. geçmişteki çapraz-kiracı sızıntı bulguları).
- **Güvenlik açığı açma.** Auth, yetkilendirme, RLS, CSP, middleware
  (`src/proxy.ts`) gibi güvenlik kritik kod yollarına dokunurken davranışı
  daraltma yönünde değil asla gevşetme yönünde değiştirme; şüpheliysen
  dokunma, ayrı onay iste.
- **Ana işleyişi bozma.** Mesajlaşma (WhatsApp/SMS/Telegram bildirimleri),
  randevu/kayıt kaydetme, düzenleme akışları her zaman aynı şekilde
  çalışmaya devam etmeli — performans/refactor amaçlı değişiklikler bu
  akışların davranışını (ne zaman/nasıl tetiklendiği, hangi verinin
  gönderildiği) değiştirmemeli.
- **İzin kutucukları ve butonların işlevini aynen koru.** Personel
  yetki/izin kutucukları, onay/red/iptal gibi aksiyon butonları şu an nasıl
  çalışıyorsa (hangi izin neyi açıp kapatıyor, hangi buton hangi API'yi
  çağırıyor) öyle çalışmaya devam etmeli; kapsam dışı bir "düzeltme" olarak
  bile olsa kullanıcı açıkça istemeden bu davranışı değiştirme.

Bu kurallar riskli/belirsiz bir değişiklik yapmadan önce her zaman geçerlidir;
kullanıcının ayrıca tekrar etmesine gerek yok.

# Test kuralı: demo hesapta bildirim numaraları (her test aşamasında)

Demo org (**Sirius Demo Güzellik Salonu**, slug `sirius-demo-salon`) üzerinde
randevu onay / revize / iptal / yeni saat önerisi gibi bildirim ve mesaj (WhatsApp,
SMS, Telegram, push) üreten HER testte, mesajlar gerçek müşteri numaralarına
değil aşağıdaki test numaralarına gitmelidir:

- **Hesap sahibi (owner) numarası:** `5553287509` (E.164: `+905553287509`)
- **Personel numarası** (randevuya personel atanmışsa / seçiliyse): `5355032634`
  (E.164: `+905355032634`)

Uygulama:
- Teste başlamadan önce demo org sahibinin ve test için seçilen personelin telefon
  alanını bu numaralara ayarla; test randevusunda müşteri telefonu olarak da bu
  numaralardan birini kullan. Gerçek görünümlü `05xx` demo müşteri numaralarına
  asla mesaj tetikleme.
- Personel seçili değilse yalnızca sahip numarasına gitmeli; personel seçiliyse
  hem sahip (`5553287509`) hem personel (`5355032634`) bildirimi doğrulanmalı.
- Bu numaralar yalnızca demo/test org'u içindir; başka kiracıya (organizasyona)
  dokunma, canlı müşteri verisini değiştirme.
- Test bitince oluşturulan test randevularını iptal/temizle (müşteri kaydı silinmez).

# Periyodik canlı mesaj testi (2-3 günde bir) — ATLANMAZ

Mesajlaşma hattının sessizce bozulmadığını erken yakalamak için **her 2-3 günde bir**
(oturum başında `docs/PERIYODIK-TEST.md` içindeki son tur tarihine bak; 3 günü geçtiyse
turu HEMEN yap, kullanıcı hatırlatmasa bile, başka işe geçmeden önce):

0. **Otomatik şablon turu (bulutta):** Vercel cron `/api/cron/test-mesajlari` her 3 günde bir aynı şablon turunu
   sabit test numaralarına kendisi gönderir (DB'ye dokunmaz); başarısızlıkta platform admine Telegram uyarısı atar.
   Aşağıdaki 1. madde elle/yedek tur içindir; elle turu yalnızca cron çalışmadıysa ya da Telegram uyarısı geldiyse yap.
1. **Şablon turu:** `npx tsx scripts/periyodik-mesaj-testi.mts` — hoş geldin, deneme 2 gün/bitti, ödeme alınamadı,
   kota %80/%100/paket bitti (sahip `5553287509`) + personel yeni randevu/talep (`5355032634`);
   her turda dönüşümlü 3 farklı dil (tr/en/ru/ar/de/es hepsi sırayla döner). Dil vermek için argüman: `en,ar,de`.
2. **Randevu akışı turu (demo org, yukarıdaki test numaralarıyla):** karışık dillerde (demo müşterinin
   `preferred_language` değerini tura göre değiştir) test randevusu oluştur → onay → hatırlatma → yeni saat
   önerisi/revize → iptal akışlarından en az 3'ünü tetikle; bildirimlerin sahip + personel numarasına
   geldiğini doğrula. Test randevularını iptal/temizle, müşteri kaydını silme.
3. **Kayıt turu (ayda bir yeterli):** personel test numarasıyla canlı yeni kayıt aç → hoş geldin mesajı gelsin →
   test org + kullanıcıyı sil (`ZZ Kayit Testi*`).
4. Sonucu (başarısız şablonlar dahil) `docs/PERIYODIK-TEST.md` tablosuna tarih + diller + sonuçla ekle ve
   kullanıcıya kısaca bildir. Başarısızlık varsa nedenini (Meta durum/jeton/kota) araştırıp raporla.

Yalnızca demo/test org ve test numaraları; gerçek müşteri numarasına ASLA mesaj tetikleme.
