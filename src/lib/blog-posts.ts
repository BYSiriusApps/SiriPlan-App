export interface BlogPost {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  /** ISO 8601 (YYYY-MM-DD) — JSON-LD `datePublished` için; `date` görüntü metnidir. */
  isoDate: string;
  /** Son güncelleme (YYYY-MM-DD) — JSON-LD `dateModified`; yoksa isoDate kullanılır. */
  updatedIso?: string;
  readTime: string;
  author: string;
  content: string;
  /** Soru-cevap bölümü — sayfada görünür + FAQPage JSON-LD (GEO/SEO). */
  faq?: { q: string; a: string }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "randevu-doluluk-orani-artirma",
    category: "İpuçları",
    title: "Salonunuzda Randevu Doluluk Oranını %40 Artırmanın 7 Yolu",
    excerpt: "Müşteri hatırlatmaları, online rezervasyon ve akıllı kampanyalarla salonunuzu nasıl dolduracağınızı keşfedin.",
    date: "15 Haziran 2026",
    isoDate: "2026-06-15",
    readTime: "5 dk",
    author: "SiriusPlan Ekibi",
    content: `
Salon sahiplerinin en büyük sorunlarından biri doluluk oranını yüksek tutmak. İstatistiklere göre ortalama bir kuaför salonunun kapasitesinin **%30-40'ı boş kalıyor**. Bu rehberde bunu tersine çevirmek için 7 kanıtlanmış yöntemi paylaşıyoruz.

## 1. WhatsApp Hatırlatmaları Kurun

Randevu öncesi otomatik WhatsApp hatırlatması, gelmeme (no-show) oranınızı %60'a kadar azaltabilir. SiriusPlan ile 24 saat ve 2 saat öncesi otomatik mesaj kurabilirsiniz.

**Örnek mesaj:**
> "Merhaba Ayşe Hanım! Yarın saat 14:00'te Elegans Kuaför'deki randevunuzu hatırlatmak istedik. Değişiklik için: [link]"

## 2. Online Randevu Sayfası Oluşturun

Müşterilerinizin %7/24 randevu alabilmesi için mobil uyumlu bir online randevu sayfası şart. Bu sayede mesai saatleri dışında bile doluluk sağlarsınız.

**Anahtar özellikler:**
- Hizmet ve personel seçimi
- Müsait saatlerin görünmesi
- Anlık onay mesajı
- Takvime ekleme linki

## 3. Instagram ve WhatsApp'ı Otomatize Edin

"Fiyatlarınız nedir?" veya "Yarın boş yeriniz var mı?" gibi sorular gün boyu zaman öldürür. AI asistanı bu soruları otomatik yanıtlar ve randevu sayfasına yönlendirir.

## 4. Bekleme Listesi Tutun

Dolu saatleri gerçekten dolu tutmak için bekleme listesi kullanın. İptal olduğunda listedeki müşteriyi anında haberdar edin. Bu saat boş kalmak yerine dolmaya devam eder.

## 5. Sadakat Programıyla Sık Geleni Ödüllendirin

"10 ziyaret = 1 bedava" gibi ödül programları müşterilerin sık gelmesini sağlar. Müşteri skoru sistemiyle en değerli müşterilerinizi tespit edip öncelikli saat sunabilirsiniz.

## 6. İnaktif Müşterilere Kampanya Gönderin

3 aydır gelmeyen müşterileriniz var mı? Onlara kişiselleştirilmiş bir WhatsApp mesajı gönderin:

> "Sizi özledik! Bu hafta gelirseniz %20 indirim sizi bekliyor. Randevu: [link]"

SiriusPlan'ın kampanya modülü bu süreci tamamen otomatize eder.

## 7. Son Dakika Boşluklarını Doldurun

O gün kalan boş saatler için "Flash kampanya" mesajı gönderin. WhatsApp listenizdeki müşterilere özel fiyatla son dakika randevusu teklif edin.

---

## Sonuç

Bu 7 yöntemi birlikte uyguladığınızda doluluk oranınızın 4-8 haftada belirgin şekilde arttığını göreceksiniz. SiriusPlan, tüm bu adımları tek platformdan otomatize etmenizi sağlar.

**14 gün ücretsiz deneyin, farkı kendiniz görün.**
    `,
    faq: [
      { q: "Randevu doluluk oranı nasıl artırılır?", a: "Otomatik WhatsApp hatırlatmaları, online randevu sayfası, bekleme listesi, sadakat programı, inaktif müşterilere kampanya ve son dakika boşluklarını doldurma gibi yöntemler birlikte uygulandığında doluluk oranı artar." },
      { q: "Boş kalan randevu saatleri nasıl doldurulur?", a: "Bekleme listesindeki uygun müşterileri arayarak ya da kısa süreli kampanyalarla son dakika boşluklarını doldurabilirsiniz. SiriusPlan'da bekleme listesi tüm planlarda kullanılabilir." },
      { q: "İnaktif müşteri nedir, nasıl geri kazanılır?", a: "Belirli bir süredir randevu almayan müşteridir. Kişiye özel bir hatırlatma mesajı ve küçük bir indirimle geri kazanma kampanyası göndermek yaygın yöntemdir." },
    ],
  },
  {
    slug: "whatsapp-ai-asistan-kurulum",
    category: "AI & Teknoloji",
    title: "WhatsApp AI Asistanı ile Mesai Saatleri Dışında Randevu Alma",
    excerpt: "7/24 çalışan yapay zeka asistanınız müşteri sorularını yanıtlar, randevu alır ve ön ödeme toplar.",
    date: "8 Haziran 2026",
    isoDate: "2026-06-08",
    readTime: "4 dk",
    author: "SiriusPlan Ekibi",
    content: `
Saat 23:00'te telefonunuza gelen bir WhatsApp mesajı: "Yarın saat 10:00'da boş yeriniz var mı?" Normalde ya görmezden gelir ya sabah yanıtlarsınız. Müşteri o sırada başka salona gider.

AI asistanı bu sorunu tamamen ortadan kaldırıyor.

## AI Asistanı Nedir?

SiriusPlan'ın AI asistanı, WhatsApp Business Cloud API ve Anthropic Claude kullanarak müşteri mesajlarını anlık analiz eder ve akıllı yanıtlar üretir.

### Ne Yapabilir?

- **Uygunluk sorgusu:** "Yarın 14:00 boş mu?" → Sistemi kontrol eder, müsaitse slot ayırır
- **Fiyat sorusu:** "Saç boyası ne kadar?" → Hizmet listenizden fiyat söyler
- **Personel seçimi:** "Ayşe hanımı istiyorum" → Sadece Ayşe'nin müsait saatlerini gösterir
- **Randevu oluşturma:** Müşteri onay verince randevuyu sisteme kaydeder
- **Ön ödeme talebi:** Kaparo toplar, sistem güncellenir

### Ne Yapamaz?

- Sisteminizde tanımlamadığınız hizmetleri satmaz
- Hayali saatler önermez
- Politikanızın dışına çıkmaz

## Kurulum Süreci

### 1. WhatsApp Business Hesabı Alın
Meta Business Manager üzerinden WhatsApp Business Cloud API başvurusu yapın. Onay süreci 3-7 iş günü alır.

### 2. SiriusPlan'a Bağlayın
Dashboard > Ayarlar > Entegrasyonlar > WhatsApp bölümünden API anahtarlarınızı girin.

### 3. Hizmet ve Fiyat Listesi Girin
AI asistanı bu listeye göre yanıt verecek. Ne kadar detaylı girerseniz o kadar akıllı yanıtlar alırsınız.

### 4. Test Edin
Kendinize bir test mesajı gönderin. Asistan birkaç saniye içinde yanıt vermelidir.

## Gerçek Sonuçlar

SiriusPlan kullanan salonlardan elde edilen veriler:
- Mesai dışı alınan randevular: **+%35**
- WhatsApp yanıt süresi: 30 dakikadan **3 saniyeye**
- No-show oranı: **-%45**

---

AI asistanı, yeni bir "personel" gibi düşünün — uyku uyumaz, asla hata yapmaz, her müşteriye aynı sabırla yaklaşır.

**SiriusPlan Pro ile bugün aktive edin.**
    `,
    faq: [
      { q: "WhatsApp AI asistanı ne yapar?", a: "Müşterinin mesajındaki uygunluk, fiyat ve personel sorularını yanıtlar, onay alınca randevuyu sisteme kaydeder. Yalnızca sizin sisteminizde tanımlı hizmet ve saatlerle çalışır." },
      { q: "WhatsApp AI asistanı kurulumu için neler gerekir?", a: "Meta üzerinden WhatsApp Business Cloud API hesabı, SiriusPlan Entegrasyonlar ekranında bağlantı ve girilmiş bir hizmet ve fiyat listesi gerekir. Meta onay süreci birkaç iş günü sürebilir." },
      { q: "AI asistanı mesai dışında da randevu alabilir mi?", a: "Evet. Asistan 7/24 çalışır; müşteri gece mesaj atsa bile müsait saatleri gösterip randevu oluşturabilir." },
    ],
  },
  {
    slug: "sadakat-programi-musteri-kaybi-onleme",
    category: "Müşteri Yönetimi",
    title: "Sadakat Programı ile Müşteri Kaybını Nasıl Önlersiniz?",
    excerpt: "Puanlama sistemi, doğum günü kampanyaları ve kişiselleştirilmiş tekliflerle müşteri bağlılığını artırın.",
    date: "1 Haziran 2026",
    isoDate: "2026-06-01",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
Yeni müşteri kazanmak, mevcut müşteriyi tutmaktan **5 kat daha maliyetlidir**. Bu yüzden müşteri sadakati, salon büyütmenin en karlı yoludur.

## Müşteri Sadakat Puanı Sistemi

SiriusPlan'ın müşteri skoru, her müşteriye 0-100 arası otomatik puan atar. Puan hesaplamada:

- **Ziyaret sıklığı** (son 3 ayda kaç kez geldi)
- **Harcama tutarı** (ortalama sepet)
- **Bağlılık süresi** (kaç aydır müşteri)
- **Referans verme** (yeni müşteri getirdi mi?)

### Puan Bantları

| Puan | Segment | Aksiyon |
|------|---------|---------|
| 80-100 | VIP | Öncelikli saat, özel indirim |
| 60-79 | Sadık | Sadakat hediyesi, doğum günü sürprizi |
| 40-59 | Orta | Geri kazanma kampanyası |
| 0-39 | Riskli | Acil kampanya mesajı |

## Doğum Günü Otomasyonu

Müşterinizin doğum gününde şunu görmesini hayal edin:

> "Doğum gününüz kutlu olsun Ayşe Hanım! 🎂 Bu ay içinde gelen ziyaretinizde saç boyasında %25 indirim sizi bekliyor."

SiriusPlan bu mesajı **otomatik olarak** doğum gününde gönderir. Hiçbir şey yapmanıza gerek yok.

## İnaktif Müşteri Kampanyaları

3 ay boyunca gelmeyen müşteriyi tespit etmek ve geri kazanmak:

### Geri Kazanma Mesajı Örneği
> "Sizi çok özledik! Son ziyaretinizden bu yana 3 ay geçti. Bu hafta gelirseniz [hizmet] hizmetinde %20 indirim yapıyoruz. Randevu alın: [link]"

Bu basit mesaj, inaktif müşterilerin **%23'ünü geri kazandırıyor**.

## Kişiselleştirilmiş Teklifler

Müşteri geçmişini kullanarak kişiselleştirilmiş teklif yapın:

- **Saç boyası müşterisi:** "Boyama zamanı geldi! Müşterimiz olduğunuz için özel fiyat..."
- **SPA müşterisi:** "Bu ay yeni aromaterapi paketi çıkardık, sizi düşünerek..."
- **Yüksek harcayıcı:** "VIP müşterilerimize özel erken rezervasyon saatleri açtık..."

## Referans Programı

Müşteriniz yeni biri getirirse her ikisine de indirim kazandıran bir referans programı sadakati katlayarak artırır.

**Sistem nasıl çalışır:**
1. Müşteri kendi referans kodunu paylaşır
2. Yeni müşteri gelir, kodu kullanır
3. Her ikisine de puan/indirim otomatik eklenir

---

## Ölçülebilir Sonuçlar

Sadakat programı aktif kullanan SiriusPlan müşterilerinden elde edilen ortalama sonuçlar:
- Tekrar ziyaret oranı: **+%34**
- Ortalama sepet tutarı: **+%18**
- Müşteri yaşam döngüsü: **2.3x uzuyor**

**Bugün başlayın — 14 gün ücretsiz.**
    `,
    faq: [
      { q: "Salon sadakat programı nasıl çalışır?", a: "Müşterilere ziyaret sıklığı, harcama ve bağlılık süresine göre bir skor verilir. Skora göre VIP, sadık, orta ve riskli gruplara ayrılan müşterilere farklı kampanyalar sunulur." },
      { q: "Müşteri kaybı nasıl önlenir?", a: "Uzun süredir gelmeyen müşterileri tespit edip kişiselleştirilmiş mesaj göndermek, doğum günü teklifi sunmak ve referans programı işletmek müşteri kaybını azaltmanın yaygın yollarıdır." },
      { q: "Doğum günü mesajı otomatik gönderilebilir mi?", a: "Evet. SiriusPlan doğum günü mesajını ve kampanya teklifini otomatik gönderebilir." },
    ],
  },
  {
    slug: "kvkk-guzellik-salonlari-rehber",
    category: "KVKK & Hukuk",
    title: "Güzellik Salonları İçin KVKK Uyum Rehberi 2026",
    excerpt: "Müşteri verilerini nasıl toplamalı, saklayıp işlemeli ve pazarlama mesajları için nasıl onay almalısınız?",
    date: "22 Mayıs 2026",
    isoDate: "2026-05-22",
    readTime: "8 dk",
    author: "SiriusPlan Ekibi",
    content: `
6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK), salon sahiplerini doğrudan ilgilendiriyor. Müşteri adı, telefon numarası, fotoğraf veya ödeme bilgisi topladığınız anda KVKK kapsamına giriyorsunuz.

## Salonların Topladığı Kişisel Veriler

- Ad, soyad, telefon, e-posta
- Randevu geçmişi ve tercihler
- Ödeme bilgileri
- Müşteri fotoğrafları (before/after)
- WhatsApp konuşmaları

Bunların hepsi **kişisel veri**. Bunları işlemek için yasal dayanağınız olmalı.

## Veri İşleme Yasal Dayanaçları

### 1. Açık Rıza
Pazarlama mesajı göndermek için **açık rıza** gerekir. "Onaylıyorum" kutusunu işaretletmeden mesaj gönderemezsiniz.

### 2. Sözleşme
Randevu aldığınızda hizmet sözleşmesi kurulur. Bu kapsamdaki veriler (ad, telefon) rıza olmadan işlenebilir.

### 3. Meşru Menfaat
Hatırlatma mesajı gibi makul iş ihtiyaçları için önceki müşterilere ulaşmak meşru menfaat kapsamında değerlendirilebilir.

## Dikkat Edilmesi Gerekenler

### Online Randevu Formu
- KVKK metni linki zorunlu
- "Kabul ediyorum" kutucuğu işaretlenmeden form gönderilememeli
- Pazarlama onayı ayrı bir kutucukla alınmalı

### WhatsApp Mesajları
- Toplu mesaj için önceden onay alınmalı
- "Beni listenizden çıkarın" talebi 48 saat içinde yerine getirilmeli

### Veri Saklama Süresi
Yasal zorunluluk olmadıkça müşteri verileri **5 yıldan uzun** saklanmamalı.

## SiriusPlan'ın KVKK Desteği

SiriusPlan, KVKK uyumunu otomatize eder:

✅ Randevu formunda zorunlu KVKK onay kutucuğu
✅ Pazarlama onayı ayrı tutuluyor
✅ Müşteri verisi silme talebi dashboard'dan işlenebiliyor
✅ Veri export ve silme özelliği
✅ SSL şifreleme ve güvenli veri saklama

---

*Bu rehber genel bilgi amaçlıdır. Hukuki danışmanlık için avukatınıza başvurun.*
    `,
    faq: [
      { q: "Güzellik salonları KVKK kapsamında mıdır?", a: "Evet. Müşteri adı, telefon, randevu geçmişi, ödeme bilgisi veya fotoğraf toplayan her salon 6698 sayılı KVKK kapsamında veri sorumlusudur." },
      { q: "Pazarlama mesajı göndermek için onay gerekir mi?", a: "Evet. Pazarlama mesajları için açık rıza gerekir ve bu onay randevu onayından ayrı bir kutucukla alınmalıdır. Randevu hatırlatması gibi hizmetin kendisiyle ilgili mesajlar sözleşme ve meşru menfaat kapsamında değerlendirilir." },
      { q: "Müşteri verisi ne kadar saklanabilir?", a: "Yasal bir zorunluluk yoksa veriler işleme amacı sona erdiğinde silinmeli ya da anonimleştirilmelidir. Kesin süreler için avukatınıza veya KVKK mevzuatına danışın." },
    ],
  },
  {
    slug: "instagram-otomatik-randevu-kurulum",
    category: "Büyüme",
    title: "Instagram'dan Otomatik Randevu: Tam Kurulum Rehberi",
    excerpt: "Instagram DM'lerinizi otomatik yanıtlayın, randevu alın ve satışlarınızı artırın. Adım adım kurulum.",
    date: "14 Mayıs 2026",
    isoDate: "2026-05-14",
    readTime: "7 dk",
    author: "SiriusPlan Ekibi",
    content: `
Instagram, güzellik salonları için en güçlü pazarlama kanallarından biri. Peki ya gelen yüzlerce DM'e nasıl yetişeceksiniz?

## Instagram DM Otomasyonu Nedir?

SiriusPlan'ın Instagram entegrasyonu sayesinde:
- Her gelen DM'e anında yanıt
- Fiyat, hizmet ve randevu soruları otomatik cevaplanır
- Randevu linki DM üzerinden paylaşılır
- Takipçi randevu aldığında sisteme otomatik kaydolur

## Adım Adım Kurulum

### Adım 1: Meta Business Manager Hesabı
instagram.com/business → Meta Business Suite → Hesap oluştur

### Adım 2: Instagram Professional Account
Kişisel hesabınızı İşletme Hesabına çevirin: Profil > Ayarlar > Hesap Türü

### Adım 3: Meta App Oluşturma
developers.facebook.com → App oluştur → Instagram Basic Display seç

### Adım 4: SiriusPlan'a Bağlama
Dashboard > Ayarlar > Entegrasyonlar > Instagram

Gerekli bilgiler:
- Page Access Token
- Page ID
- Verify Token (SiriusPlan size verir)

### Adım 5: Webhook Kurulumu
Meta App → Webhooks → Instagram → SiriusPlan webhook URL'ini gir

### Adım 6: Test
Hesabınıza test mesajı gönderin. Sistem yanıt vermeli.

## Yanıt Şablonları

Hangi mesaj gelirse AI ne yanıt verir?

**"Fiyatlarınız nedir?"**
→ Hizmet listeniz gösterilir

**"Yarın yer var mı?"**
→ Müsait saatler listelenir, randevu linki gönderilir

**"Ayşe hanımla randevu alabilir miyim?"**
→ Sadece Ayşe'nin müsait saatleri gösterilir

**"Ne zaman açıksınız?"**
→ Çalışma saatleriniz söylenir

## Sonuçlar

Entegrasyonu aktif kullanan salonlarda:
- DM yanıt süresi: 45 dakikadan **8 saniyeye**
- Instagram üzerinden alınan randevu: **+%120**
- Müşteri kaybı: **-%30**

---

**SiriusPlan Pro ile Instagram AI asistanınızı bugün aktive edin.**
    `,
    faq: [
      { q: "Instagram DM'den otomatik randevu nasıl alınır?", a: "Instagram işletme hesabınızı Meta üzerinden SiriusPlan'a bağlarsınız. Gelen mesajlara fiyat, saat ve personel sorularının yanıtı otomatik verilir, randevu linki DM'de paylaşılır." },
      { q: "Instagram entegrasyonu için hangi hesap türü gerekir?", a: "Kişisel hesap yerine Instagram İşletme (Professional) hesabı gerekir; Meta Business hesabına bağlı olmalıdır." },
      { q: "Instagram AI asistanı fiyat sorularını yanıtlar mı?", a: "Evet. Asistan, SiriusPlan'da tanımladığınız hizmet listesi ve fiyatlarla yanıt verir." },
    ],
  },
  {
    slug: "kdv-komisyon-raporlama-otomasyonu",
    category: "Ciro",
    title: "Salonunuzda KDV ve Komisyon Raporlamasını Otomatikleştirin",
    excerpt: "Personel bazlı komisyon takibi, KDV beyanı için hazır raporlar ve tek tıkla PDF export.",
    date: "5 Mayıs 2026",
    isoDate: "2026-05-05",
    readTime: "4 dk",
    author: "SiriusPlan Ekibi",
    content: `
Her ay muhasebeciye "Bu ay ne kadar kazandık?" sorusunu sormak yerine, sisteminizin sizi otomatik bilgilendirmesini hayal edin.

## Ciro Takibinin Önemi

Salon sahiplerinin %70'i gerçek karlılıklarını bilmiyor. Brüt ciro ile net kar arasındaki farkı görmek için:
- Personel giderleri
- KDV kesintisi
- Malzeme maliyeti
- Kira ve sabit giderler

hepsini hesaba katmak gerekiyor.

## SiriusPlan Ciro Dashboard'u

### Anlık Görünüm
- Bugünkü ciro
- Bu haftanın toplamı
- Bu ayın hedef vs. gerçek
- Personel bazlı performans

### KDV Raporu
Her hizmet için KDV dahil/hariç tutarlar otomatik ayrıştırılır. Muhasebeci için hazır KDV raporu PDF olarak indirilebilir.

### Personel Komisyon Hesaplama

**Örnek:**
- Ayşe hanım bu ay 15.000 TL hizmet vermiş
- Komisyon oranı %30
- Sistem otomatik: 15.000 × 0.30 = **4.500 TL komisyon**

Bu hesaplama her personel için otomatik yapılır, aylık bordro hazır.

## Raporları Export Etme

### PDF Raporu
Muhasebeciye gönderilmeye hazır, kurumsal formatlı PDF.

### Excel Dosyası
Kendi analizleriniz için ham veri. Pivot tablo, grafik, dilediğiniz analiz.

### JSON Format
Muhasebe yazılımınıza aktarım için makine okunabilir format.

## Gider Takibi

Sadece geliri değil, giderleri de takip edin:
- Kira, elektrik, su, internet
- Malzeme ve ürün alımları
- Personel maaşları
- Reklam harcamaları

Net kar = Ciro - Giderler. SiriusPlan bunu otomatik hesaplar.

---

## Sonuç

El hesabı ve Excel yerine SiriusPlan'ın otomatik raporlama sistemi ile her ay 3-4 saat tasarruf edin. Muhasebeci maliyetinizi düşürün.

**14 gün ücretsiz deneyin.**
    `,
    faq: [
      { q: "Salon için KDV raporu nasıl hazırlanır?", a: "SiriusPlan her hizmet için KDV dahil ve hariç tutarları ayırır ve muhasebecinize gönderebileceğiniz PDF rapor üretir. Beyan için son kontrolü muhasebecinizle yapın." },
      { q: "Personel komisyonu nasıl hesaplanır?", a: "Personelin verdiği hizmet cirosu komisyon oranıyla çarpılır. Örneğin 15.000 ₺ ciro ve %30 komisyonda komisyon 4.500 ₺ olur." },
      { q: "Salon net karı nasıl bulunur?", a: "Net kâr, cirodan kira, malzeme, personel ve reklam gibi giderlerin çıkarılmasıyla bulunur. SiriusPlan gelir ve giderleri birlikte tutarak bunu otomatik hesaplar." },
    ],
  },
  {
    slug: "randevu-no-show-azaltma",
    category: "İpuçları",
    title: "Randevuya Gelmeme (No-Show) Oranını Azaltmanın 6 Yolu",
    excerpt: "Hatırlatma, ön ödeme, onay akışı ve bekleme listesiyle boş geçen randevu saatlerini nasıl önlersiniz?",
    date: "19 Eylül 2026",
    isoDate: "2026-09-19",
    readTime: "5 dk",
    author: "SiriusPlan Ekibi",
    content: `
Randevu almış ama gelmeyen müşteri, salonunuz için doğrudan kayıp demek: o saat başka bir müşteriye satılabilirdi. Sektör ortalamasına göre randevu sistemi kullanmayan salonlarda no-show oranı **%15-20**'ye kadar çıkabiliyor. İyi haber: bu oranı sistematik olarak düşürmek mümkün.

## 1. Otomatik WhatsApp Hatırlatmaları Kurun

Randevudan 24 saat ve 2 saat önce gönderilen otomatik hatırlatma, unutmadan kaynaklı no-show'ların büyük kısmını ortadan kaldırır.

**Örnek mesaj:**
> "Merhaba Ayşe Hanım! Yarın saat 14:00'te Elegans Kuaför'deki randevunuzu hatırlatmak istedik. Değişiklik için: [link]"

SiriusPlan'da bu hatırlatmalar kurulum sonrası tamamen otomatik çalışır, her randevu için ayrı ayrı ayarlamanız gerekmez.

## 2. Onay Gerektiren Randevu Akışı Kullanın

Randevu linkinden gelen her talebi otomatik onaylamak yerine, salon sahibinin veya personelin "Onayla", "Yeni Saat Öner" ya da "İptal Et" seçeneklerinden birini seçtiği bir akış kullanmak, hem çakışmaları önler hem de müşteriyle son bir teyit noktası yaratır. Müsait olmayan bir saate düşen talebi "Yeni Saat Öner" ile düzeltmek, müşteriyi kaybetmek yerine doğru saate taşımanızı sağlar.

## 3. Ön Ödeme (Kaparo) Talep Edin

Özellikle yoğun saatlerde veya daha önce gelmemiş müşterilerde küçük bir kaparo istemek, randevuyu "bedelsiz" olmaktan çıkarır. Kaparo veren müşterinin gelme oranı belirgin şekilde yükselir.

## 4. Müşteri Skoruyla Riskli Müşterileri Önceden Belirleyin

SiriusPlan'ın müşteri skoru, ziyaret sıklığı ve geçmiş davranışa göre her müşteriye 0-100 arası puan verir:

| Puan | Segment | Öneri |
|------|---------|---------|
| 80-100 | VIP | Standart akış yeterli |
| 40-59 | Orta | Ekstra hatırlatma gönderin |
| 0-39 | Riskli | Kaparo isteyin veya telefonla teyit alın |

Riskli segmentteki müşteriye özel bir teyit adımı eklemek, boş kalma riskini en baştan azaltır.

## 5. Bekleme Listesi Tutun

Bir randevu iptal olduğunda o saat boş kalmak zorunda değil. Bekleme listesindeki müşteriyi anında bilgilendirip saati doldurabilirsiniz — hem no-show'un maliyetini sıfırlar hem de bekleyen müşteriyi memnun eder.

## 6. İptal Politikanızı Net ve Kolay Erişilebilir Yapın

Müşterinin randevusunu değiştirmesi zorsa, hiç haber vermeden gelmemeyi tercih edebilir. Randevu onay mesajınıza tek tıkla iptal/değişiklik linki eklemek, "gelemeyeceğim ama nasıl haber vereceğimi bilmiyorum" durumunu ortadan kaldırır.

---

## Sonuç

Bu 6 yöntem tek başına da fark yaratır, birlikte uygulandığında no-show oranınızı belirgin şekilde düşürür. SiriusPlan, hatırlatmadan onay akışına, müşteri skorundan bekleme listesine kadar bu adımların tamamını tek panelden otomatikleştirir.

**14 gün ücretsiz deneyin, farkı kendiniz görün.**
    `,
    faq: [
      { q: "No-show nedir?", a: "No-show, müşterinin randevu alıp haber vermeden gelmemesidir. Boş kalan saat salonun geri alınamayan gelir kaybıdır." },
      { q: "Randevuya gelmeme oranı nasıl azaltılır?", a: "Otomatik WhatsApp hatırlatması, onay gerektiren randevu akışı, ön ödeme (kaparo), müşteri skoru ile riskli müşterileri belirleme, bekleme listesi ve net bir iptal politikası en etkili yöntemlerdir." },
      { q: "Ön ödeme (kaparo) no-show'u azaltır mı?", a: "Evet. Müşteri ön ödeme yaptığında randevuya bağlılığı artar; gelmeme riski belirgin biçimde düşer." },
    ],
  },
  {
    slug: "salon-personel-prim-maas-hesaplama",
    category: "Personel Yönetimi",
    title: "Salon Personeli İçin Maaş ve Prim Hesaplama Rehberi",
    excerpt: "Taban maaş, komisyon ve bahşişi ay sonunda Excel'siz, hatasız hesaplayın: kuaför ve güzellik salonları için prim hesaplama yöntemi.",
    date: "30 Eylül 2026",
    isoDate: "2026-09-30",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
Ay sonu geldiğinde salon sahiplerinin en çok vakit kaybettiği iş: personelin maaş ve primini hesaplamak. Defter, Excel ya da not defteri… Kim kaç randevuya baktı, hangi hizmet ne kadar getirdi, bahşişler nereye yazıldı? Tek bir yanlış toplam, hem sizin hem personelin motivasyonunu bozar. Bu rehberde **kuaför prim hesaplama** mantığını adım adım anlatıyor ve süreci nasıl otomatikleştireceğinizi gösteriyoruz.

## 1. Salonlarda Yaygın 3 Ücret Modeli

Personel ücretlendirmede genelde şu üç yöntemden biri (ya da karışımı) kullanılır:

| Model | Nasıl çalışır | Avantajı | Dezavantajı |
|-------|---------------|----------|-------------|
| **Sabit maaş** | Ay sonunda herkese aynı tutar | Öngörülebilir gider | Performansı ödüllendirmez |
| **Yalnızca komisyon** | Yapılan cironun belirli yüzdesi | Personeli satışa teşvik eder | Sakin aylarda personel kaybı riski |
| **Taban maaş + komisyon** | Düşük sabit tutar + ciro yüzdesi | Hem güvence hem motivasyon | Hesaplaması manuel yapılırsa zahmetli |

Sektörde en dengeli sonucu genellikle **taban maaş + komisyon** modeli verir; ancak hesaplaması en karmaşık olan da odur. Çözüm, hesabı elle yapmaktan vazgeçmek.

## 2. Personel Maaşı Nasıl Hesaplanır? (Formül)

Taban maaş + komisyon + bahşiş modelinde aylık toplam şöyle bulunur:

**Toplam Ödeme = Taban Maaş + (Aylık Ciro × Komisyon Oranı) + Bahşiş**

**Örnek:** Taban maaşı 15.000 ₺, komisyon oranı %20 olan bir kuaförün ay içinde tamamlanan randevu cirosu 60.000 ₺, bahşişi 1.200 ₺ ise:

- Komisyon: 60.000 × 0,20 = **12.000 ₺**
- Toplam: 15.000 + 12.000 + 1.200 = **28.200 ₺**

Formül basit, ama asıl zorluk "aylık ciro" rakamını doğru bulmakta.

## 3. Ciro Hesabında En Sık Yapılan Hata

Randevu defterinden ciro çıkarırken iptal edilen, gelmeyen ya da ertelenen randevuları yanlışlıkla dahil etmek çok yaygın bir hatadır. Komisyon yalnızca **gerçekten tamamlanmış** hizmetler üzerinden hesaplanmalıdır. Aksi halde personele hak etmediği prim ödersiniz — ya da tersi, unutulan bir randevu yüzünden hak ettiği primi eksik verirsiniz.

Bu yüzden ciroyu, "randevu alındı" değil "**hizmet tamamlandı**" durumuna bağlamak en doğru yöntemdir.

## 4. Bahşişleri Şeffaf Yönetin

Bahşiş, ekip içinde en çok tartışma çıkaran kalemdir. Öneri: her bahşişi, ilgili randevuya kaydedin. Böylece ay sonunda kimin ne kadar bahşiş aldığı tartışmasız ve izlenebilir olur.

## 5. SiriusPlan ile Otomatik Maaş ve Prim Hesaplama

SiriusPlan'ın **Personel → Maaş Hesaplama** ekranı bu işi sizin yerinize yapar:

- Ay ve yıl seçersiniz.
- Aktif her personel için **taban maaş, komisyon oranı, tamamlanan randevu cirosu ve bahşiş** otomatik listelenir.
- Komisyon yalnızca **tamamlandı** durumundaki randevulardan hesaplanır; iptal ve gelmeyenler dışarıda kalır.
- Personelin toplam ödemesi ve tüm ekibin genel toplamı tek bakışta görünür.
- İsterseniz tek tıkla o kişinin maaşını **gider kaydı** olarak Gelir-Gider sayfanıza işleyebilirsiniz; böylece aylık kâr-zarar raporunuz otomatik güncel kalır.

Taban maaş ve komisyon oranını personel kartından bir kez girmeniz yeterli. Her ay Excel açmak, formül kopyalamak ya da randevu defterini tek tek toplamak gerekmez.

## 6. Ay Sonu Kontrol Listesi

1. Ayın tüm randevularının durumunu güncelleyin (tamamlandı / iptal / gelmedi).
2. Bahşişlerin ilgili randevulara girildiğini kontrol edin.
3. Maaş Hesaplama ekranından ayı seçip dökümü inceleyin.
4. Personelle dökümü paylaşıp onay alın.
5. Ödemeleri gider olarak kaydedin.

*Not: Bu yazı genel bilgilendirme amaçlıdır; bordro, vergi ve SGK yükümlülükleri için muhasebecinize danışmanız gerekir.*

---

## Sonuç

Adil ve şeffaf bir prim sistemi, personelin bağlılığını artırır ve ay sonu tartışmalarını ortadan kaldırır. SiriusPlan, taban maaş, komisyon ve bahşişi tamamlanan randevulardan otomatik hesaplayarak size saatler kazandırır.

**14 gün ücretsiz deneyin, ilk ay sonu hesabınızı saniyeler içinde görün.**
    `,
    faq: [
      { q: "Salon personel maaşı nasıl hesaplanır?", a: "Taban maaş, komisyon ve bahşiş modelinde toplam ödeme şu formülle bulunur: Taban Maaş + (Aylık Ciro × Komisyon Oranı) + Bahşiş." },
      { q: "Komisyon hangi randevulardan hesaplanmalı?", a: "Yalnızca tamamlanmış hizmetlerden. İptal edilen, gelmeyen veya ertelenen randevular cirodan sayılmamalıdır." },
      { q: "SiriusPlan'da personel maaş hesabı nasıl yapılır?", a: "Personel, Maaş Hesaplama ekranında ay ve yıl seçilir. Taban maaş, komisyon, tamamlanan randevu cirosu ve bahşiş otomatik listelenir; isterseniz tek tıkla gider kaydına işlenir." },
    ],
  },
  {
    slug: "randevu-bekleme-listesi-bos-saat-doldurma",
    category: "Müşteri Yönetimi",
    title: "Bekleme Listesi ile İptal Olan Randevu Saatini Doldurun",
    excerpt: "İptal ve son dakika boşlukları gelir kaybıdır. Randevu bekleme listesi kurarak boşalan saati birkaç dakikada yeniden satmanın yolu.",
    date: "5 Ekim 2026",
    isoDate: "2026-10-05",
    readTime: "5 dk",
    author: "SiriusPlan Ekibi",
    content: `
"Cumartesi 15:00 dolu" dediğiniz müşteri ertesi gün başka salona gider. Sonra o saat iptal olur ve boş kalır. İki kayıp da aynı sorundan çıkar: **dolu saat isteyen müşteriyi kaydedecek bir sıra yok.** Randevu bekleme listesi bu açığı kapatır. Bu rehberde iptal olan randevuyu doldurmanın pratik yöntemini adım adım anlatıyoruz.

## 1. Bekleme Listesi Nedir, Neden Gelir Getirir?

Bekleme listesi, istediği saat dolu olan müşterinin **adını, telefonunu, istediği hizmeti ve uygun olduğu zamanları** kaydettiğiniz bir sıradır. Bir randevu iptal olduğunda listeye bakar, uygun müşteriyi arar ve saati doldurursunuz.

Hesap basit: ortalama hizmet bedeli 800 ₺ olan bir salonda haftada 3 iptal boş kalırsa, ayda yaklaşık **9.600 ₺** kaybedilir. Listeden yalnızca yarısını doldursanız bile bu kaybın önemli kısmı geri gelir.

## 2. Hangi Durumlarda Listeye Almalısınız?

- İstenen gün veya saat tamamen dolu olduğunda
- Müşteri belirli bir personeli istiyor ve o personelin takvimi doluysa
- Müşteri "başka saat olursa haber verin" dediğinde
- Randevu linkinden gelen talebi şimdilik karşılayamıyorsanız

Her seferinde aynı üç bilgiyi alın: **hizmet, personel tercihi ve uygun günler.** Listeyi sonradan eşleştirmek bu bilgilerle kolaylaşır.

## 3. Boşalan Saati Doldurmanın 4 Adımı

1. **Boşluğu görün.** İptali aldığınız anda takvimde o saat boşalmış olur.
2. **Listeden eşleştirin.** Aynı hizmeti isteyen ve uygun günü tutan müşteriyi seçin. Personel tercihi olanlara öncelik verin.
3. **Hızlı arayın veya yazın.** İptal olan saat kısa sürede satılmazsa değeri düşer. Mesaj kısa ve net olsun:
> "Merhaba Ayşe Hanım! Cumartesi 15:00'te yer açıldı. Sizin için ayırmamı ister misiniz? Cevabınızı bekliyorum."
4. **Kaydı kapatın.** Müşteri kabul ederse randevuyu oluşturun, listedeki kaydı kapatın.

## 4. Sık Yapılan Hatalar

- **Listeyi defter veya Excel'de tutmak:** İptal anında dosyayı açıp aramak vakit kaybettirir, çoğu zaman liste unutulur.
- **Kimi aradığınızı kaydetmemek:** Aynı müşteriyi iki kez aramak ya da bir müşteriyi atlamak olur.
- **Eski kayıtları temizlememek:** Randevusunu başka yerden alan müşteriyi aramak güveni zedeler.
- **Sadece iptallerde kullanmak:** Liste, salonunuzun gerçek talebini de gösterir. Hep aynı saat aralığı isteniyorsa o saate personel veya mesai eklemek mantıklıdır.

## 5. SiriusPlan'da Bekleme Listesi

SiriusPlan'ın **Bekleme Listesi** sayfası bu süreci tek yerde toplar ve **Starter dahil tüm planlarda** kullanılabilir.

- Müşteriyi, istediği hizmeti, personel tercihini ve uygun tarihlerini kaydedersiniz.
- Her kayıt bir durum taşır: **Bekliyor, Bilgilendirildi, Randevu Alındı, Süresi Doldu.** Kimi aradığınız ve kimin kaldığı nettir.
- Müşteriyi aradığınızda **"Bilgilendirdim"** ile işaretlersiniz.
- Müşteri kabul ederse aynı kayıttan **"Randevu Oluştur"** ile randevuyu açarsınız.
- Artık geçerli olmayan talepleri **"Süresi Doldu"** ile kapatırsınız. "Aktif / Tümü" filtresi yalnızca bekleyenleri gösterir.

Not: Bekleme listesi, müşteriyi sizin adınıza otomatik aramaz. Sıra ve kayıt düzeni sağlar, iletişimi siz yönetirsiniz. Bu da müşteriye kişisel dokunuş katar.

## 6. Hafta İçi Uygulama Planı

1. Bu hafta dolu saat nedeniyle geri çevirdiğiniz her müşteriyi listeye ekleyin.
2. Her iptalde ilk iş listeyi kontrol edin.
3. Hafta sonunda kaç saatin listeden dolduğunu sayın.
4. Hep aynı saat aralığı isteniyorsa mesai veya personel planınızı gözden geçirin.

---

## Sonuç

Boş kalan saat, geri alınamayan bir gelirdir. Bekleme listesi sayesinde iptal, kaybetmek yerine yeniden satmak anlamına gelir. SiriusPlan'da müşteriyi kaydeder, durumunu izler ve boşalan saati tek tıkla randevuya çevirirsiniz.

**14 gün ücretsiz deneyin, ilk iptal olan saati birlikte doldurun.**
    `,
    faq: [
      { q: "Randevu bekleme listesi nedir?", a: "İstediği saat dolu olan müşterinin adı, telefonu, hizmeti ve uygun zamanlarıyla kaydedildiği sıradır. Bir randevu iptal olduğunda uygun müşteri aranarak saat doldurulur." },
      { q: "İptal olan randevu saati nasıl doldurulur?", a: "Boşluğu görün, bekleme listesinden aynı hizmeti isteyen uygun müşteriyi seçin, hızlıca arayın ya da mesaj yazın ve kabul ederse randevuyu oluşturup kaydı kapatın." },
      { q: "SiriusPlan'da bekleme listesi hangi planlarda var?", a: "Starter dahil tüm planlarda kullanılabilir. Liste müşteriyi otomatik aramaz; kayıt ve durum takibini sağlar." },
    ],
  },
  {
    slug: "seans-paketi-satisi-takibi-guzellik-salonu",
    category: "Ciro",
    title: "Seans Paketi Satışı: Peşin Gelir ve Kalan Seans Takibi",
    excerpt: "10 seans lazer, 6 seans cilt bakımı gibi paketlerle peşin gelir elde edin; kalan seansı Excel'siz, müşteri bazlı takip edin.",
    date: "5 Kasım 2026",
    isoDate: "2026-11-05",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
"10 seans lazer epilasyon alıyorum, kaç seansım kaldı?" sorusuna defterden cevap aramak hem vakit alır hem hataya açıktır. Seans paketi satmak salonlar için güçlü bir gelir yöntemidir; ama paketler düzenli takip edilmezse müşteri güveni de, ciro doğruluğu da zarar görür. Bu rehberde **seans paketi** satışını ve kalan seans takibini adım adım anlatıyoruz.

## 1. Seans Paketi Salona Ne Kazandırır?

- **Peşin gelir:** Paket bedeli satış anında tahsil edilir, nakit akışınız rahatlar.
- **Müşteri bağlılığı:** Paketi olan müşteri bir sonraki seans için başka salona gitmez.
- **Planlanabilir doluluk:** Kalan seansı olan müşteriler için ileri tarihli randevular alırsınız.
- **Daha yüksek sepet:** Tek seans yerine paket önermek ortalama harcamayı artırır.

Hangi hizmetler pakete uygundur? Tekrar gerektiren hizmetler: lazer epilasyon, cilt bakımı, bölgesel zayıflama, kalıcı makyaj dokunuşları, ağda serileri.

## 2. Paket Fiyatını Nasıl Belirlersiniz?

Basit bir yöntem: tek seans fiyatını seans sayısıyla çarpın, ardından makul bir paket avantajı uygulayın.

**Örnek:** Tek seans 1.000 ₺ ise 10 seanslık paket 10.000 ₺ eder. %10 paket avantajıyla 9.000 ₺ olarak satarsanız, müşteri seans başına 900 ₺ öder ve siz tutarı peşin alırsınız.

İndirim oranını hizmetin maliyetine göre belirleyin; çok yüksek indirim kârınızı eritir.

## 3. Paket Takibinde En Sık Yapılan Hatalar

- **Kalan seansı defterde tutmak:** Sayfa kaybolur, yazı okunmaz, sayı yanlış düşülür.
- **Aynı seansı iki kez düşmek ya da hiç düşmemek:** İptal edilen randevu seans sayılır mı, karışır.
- **Cirodan çifte sayım:** Paket satıldığında gelir yazılır, seans günü yine ücret girilirse ciro olduğundan yüksek görünür.
- **Süre sonunu unutmak:** Paketin geçerlilik tarihi takip edilmezse anlaşmazlık çıkar.
- **Biten paketi fark etmemek:** Son seansta yeni paket önerme fırsatı kaçar.

## 4. SiriusPlan'da Paket / Seans Takibi

SiriusPlan'ın **Paketler** özelliği bu süreci otomatikleştirir ve tüm planlarda kullanılabilir.

- Müşteri kartından **"Paket Sat"** ile paket adını, toplam seans sayısını, ödenen tutarı ve isterseniz geçerlilik tarihini girersiniz.
- Randevuyu **tamamladığınızda** ilgili paketten otomatik olarak bir seans düşülür. Tamamlama ekranındaki **"Paketten düş"** kutusu varsayılan olarak açıktır.
- Seans paketten düşüldüğünde randevu ayrıca ücretlendirilmez, böylece **ciro iki kez sayılmaz.**
- **Paketler** sayfasında tüm aktif paketler, kalan seansı az olandan çok olana doğru listelenir. "1 seans kaldı" uyarısı yeni paket satışı için size hatırlatma olur.
- Paket satışı isterseniz Gelir-Gider sayfanıza **"Paket / Seans Satışı"** kategorisiyle gelir olarak işlenir.

Paketi olmayan müşteriler için randevu akışı aynı şekilde çalışmaya devam eder; paket opsiyonel bir katmandır.

## 5. Paket Satışını Başlatmak İçin 5 Adım

1. Tekrar gerektiren 2-3 hizmetinizi seçin ve paket fiyatlarını belirleyin.
2. Danışma ve seans bitişlerinde pakete dönüştürme önerisini standart hale getirin.
3. Satışta paketi müşteri kartına kaydedin ve geçerlilik süresini net söyleyin.
4. Her randevuyu tamamlarken seansın düşüldüğünü kontrol edin.
5. Paket bitmeden bir önceki seansta yenileme teklifi yapın.

*Not: Paket satışı ve ön ödemelere ilişkin vergi ve fatura yükümlülükleri için muhasebecinize danışmanız gerekir.*

---

## Sonuç

Seans paketi, doğru takip edildiğinde salonun hem nakit akışını hem müşteri sadakatini güçlendirir. SiriusPlan kalan seansı sizin yerinize sayar, ciroyu çifte saymaz ve paketi bitmek üzere olan müşteriyi önünüze getirir.

**14 gün ücretsiz deneyin, ilk seans paketinizi birkaç dakikada tanımlayın.**
    `,
    faq: [
      {
        q: "Seans paketi nedir?",
        a: "Seans paketi, müşterinin birden fazla seansı peşin ve genellikle indirimli fiyatla satın aldığı hizmet paketidir. Örneğin 10 seans lazer epilasyon ya da 6 seans cilt bakımı. Salon peşin gelir elde eder, müşteri de seans başına daha az öder.",
      },
      {
        q: "Seans paketi fiyatı nasıl hesaplanır?",
        a: "Tek seans fiyatı seans sayısıyla çarpılır, ardından makul bir paket avantajı uygulanır. Örneğin tek seans 1.000 ₺ ise 10 seanslık paket 10.000 ₺ eder; %10 avantajla 9.000 ₺ olarak satılır. İndirim oranı hizmetin maliyetine göre belirlenmelidir.",
      },
      {
        q: "Kalan seans sayısı nasıl takip edilir?",
        a: "SiriusPlan'da paket müşteri kartına kaydedilir. Randevu tamamlandığında paketten otomatik bir seans düşülür ve Paketler sayfasında kalan seans sayısı görünür. Böylece defter veya Excel gerekmez.",
      },
      {
        q: "Seans paketi satışında ciro iki kez sayılır mı?",
        a: "Hayır. SiriusPlan'da seans paketten düşüldüğünde randevu ayrıca ücretlendirilmez; gelir yalnızca paket satışı sırasında kaydedilir.",
      },
      {
        q: "SiriusPlan'da paket özelliği hangi planlarda var?",
        a: "Paket ve seans takibi tüm SiriusPlan planlarında kullanılabilir. 14 gün ücretsiz deneme ile test edebilirsiniz.",
      },
    ],
  },
  {
    slug: "nail-estetik-diyetisyen-randevu-sistemi-farklari",
    category: "Sektörler",
    title: "Nail, Estetik ve Diyetisyen İçin Randevu Sistemi Farkları",
    excerpt: "Nail stüdyosu, estetik merkezi ve diyetisyen aynı randevu programını kullanamaz. Her sektörün ihtiyacı ve doğru ayarı bu rehberde.",
    date: "21 Kasım 2026",
    isoDate: "2026-11-21",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
"Randevu programı hepsi aynı" diye düşünürseniz ilk ay içinde sorun çıkar. Nail stüdyosunda iki saatlik bir jel uygulaması, estetik merkezinde 20 dakikalık bir kontrol seansı, diyetisyende haftalık online görüşme: üçü de randevudur ama **süre, tekrar, ödeme ve gizlilik ihtiyacı** birbirinden çok farklıdır. Bu rehberde üç sektörün gerçek farklarını ve her biri için doğru kurulumu anlatıyoruz.

## 1. Üç Sektör Arasındaki Temel Fark

| | Nail stüdyosu | Estetik merkezi | Diyetisyen |
|---|---|---|---|
| Tipik süre | 45-150 dk | 15-60 dk | 20-45 dk |
| Müşteri dönüşü | 3-4 haftada bir | Seans serisi + kontrol | Haftalık / 2 haftalık |
| Ödeme biçimi | Tek seferlik | Paket veya peşin | Paket veya danışmanlık süresi |
| Hassas veri | Düşük | Yüksek | Yüksek |
| En büyük kayıp | Uzun hizmette gecikme | Seansı atlayan müşteri | Takibi bırakan danışan |

Aynı programı üç sektörde kullanabilirsiniz, ama **ayarlar sektöre göre değişmelidir.** Aşağıda nasıl olduğunu görelim.

## 2. Nail Stüdyosu: Süre Doğru Girilmezse Gün Kayar

Nail işinde sorun genellikle takvimin doluluğu değil, **hizmet süresinin yanlış tanımlanmasıdır.** Manikür 45 dakika, protez tırnak 120 dakika sürer; ikisini aynı slot uzunluğuna koyarsanız arkadaki müşteri bekler.

- **Her hizmeti gerçek süresiyle girin.** "Jel + nail art" ile "sadece jel" ayrı hizmet olsun. Takvim, süreye göre yer ayırır.
- **Doldurma (bakım) hatırlatması planlayın.** Protez ve jel müşterisi yaklaşık 3-4 hafta sonra geri gelir. Bu müşteriye zamanında yazmak, gelirin en kolay kaynağıdır.
- **Personel bazlı takvim kullanın.** Her ustanın kendi hızı ve uzmanlığı vardır; müşteri istediği ustayı seçebilir.
- **Boşalan uzun slotları bekleme listesiyle doldurun.** İki saatlik bir boşluk, 30 dakikalık boşluktan çok daha pahalıdır.

## 3. Estetik Merkezi: Seri Seans ve Gizlilik

Estetik merkezlerinde müşteri tek seferde gelmez; lazer, cilt bakımı ve benzeri işlemler **seanslar halinde** yapılır. İki konu öne çıkar:

**Seans takibi.** "10 seans" satan merkez, kaçıncı seansta olduğunu ve kaç seansı kaldığını anlık bilmelidir. Defter veya Excel'de bu takip bir süre sonra karışır. Paket satışı yapıp kalan seansı sistemden izlemek hem müşteriye güven verir hem peşin geliri güvenceye alır. Ayrıntısı için [seans paketi satışı rehberimize](/blog/seans-paketi-satisi-takibi-guzellik-salonu) bakabilirsiniz.

**Kişisel veri.** Estetik işlemler hassas bilgi içerir. Müşteri verisinin nerede ve nasıl tutulduğu önemlidir; aydınlatma metni ve açık rıza süreçleri ihmal edilmemelidir. Genel çerçeve için [KVKK rehberimizi](/blog/kvkk-guzellik-salonlari-rehber) inceleyin. Not: Yazılım yasal sorumluluğu devretmez; süreçlerinizi bir hukuk danışmanıyla doğrulamanızı öneririz.

Ek olarak, kontrol seansını atlayan müşteriye otomatik **randevu hatırlatması** gitmesi, atlanan seans oranını belirgin biçimde düşürür.

## 4. Diyetisyen: Tekrar Eden Görüşme ve Takip

Diyetisyende asıl gelir **ilk görüşmede değil, ikinci ve üçüncü görüşmede** oluşur. Danışanların büyük bölümü ilk haftalardan sonra takibi bırakır. Bu yüzden iki şey kritiktir:

- **Bir sonraki randevuyu görüşme bitmeden verin.** "Haftaya aynı saatte görüşelim" demek, takibi kendiliğinden sürdürür.
- **Hatırlatma gönderin.** Online veya yüz yüze fark etmeksizin, randevudan önce giden bir mesaj gelmeme oranını düşürür.
- **Danışmanlık sürecini paket olarak satın.** "4 haftalık program" gibi peşin satılan bir süreç, hem gelir hem devamlılık sağlar.

Diyetisyen için ayrıca randevu notlarını düzenli tutmak önemlidir: kime ne söylediğinizi bir sonraki görüşmede hatırlamak profesyonel görünmenizi sağlar.

## 5. Ortak İhtiyaçlar: Hangi Sektör Olursanız Olun

Üç sektörün de ortak ihtiyacı aynıdır:

1. **Randevu hatırlatması:** Gelmeme (no-show) oranını düşürmenin en ucuz yolu. [Gelmeme oranını azaltma rehberimize](/blog/randevu-no-show-azaltma) göz atın.
2. **Online randevu linki:** Müşteri gece 23:00'te de randevu alabilmeli.
3. **Müşteri kaydı:** Geçmiş randevular ve notlar tek yerde.
4. **Doğru raporlama:** Hangi hizmet kazandırıyor, hangi saat boş kalıyor?

## 6. SiriusPlan'da Sektörünüze Göre Kurulum

SiriusPlan'a kayıt olurken işletme türünüzü (nail salon, estetik klinik, diyetisyen ve diğerleri) seçersiniz. Sonrasında:

- Hizmetlerinizi **gerçek sürelerle** tanımlayın.
- Personelinizi ekleyin; çalışma saatlerini girin.
- Randevu linkinizi Instagram biyografinize ve Google profilinize ekleyin.
- Seans/paket satıyorsanız **Paketler** bölümünü kullanın.
- Hatırlatmaları açık tutun.

Sektörünüze özel sayfalarda ayrıntıları görebilirsiniz: [nail stüdyoları](/kategori/nail), [estetik merkezleri](/kategori/estetik) ve [diyetisyenler](/kategori/diyetisyen) için SiriusPlan.

---

## Sonuç

Doğru randevu sistemi, sektörünüzün ritmine uyan sistemdir: nail'de süre, estetikte seri seans ve gizlilik, diyetisyende takip sürekliliği. Aynı altyapıyı, ayarları sektörünüze göre yaparak kullanırsınız.

**14 gün ücretsiz deneyin, sektörünüze göre kurulumu birlikte yapalım.**
    `,
    faq: [
      {
        q: "Nail stüdyosu için en uygun randevu sistemi hangisi?",
        a: "Nail stüdyosunda hizmetleri gerçek süreleriyle tanımlayabilen, personel bazlı takvim sunan ve hatırlatma gönderebilen bir sistem uygundur. SiriusPlan'da her hizmetin süresi ayrı girilir ve takvim buna göre yer ayırır.",
      },
      {
        q: "Estetik merkezi için randevu programında neler olmalı?",
        a: "Seans paketi ve kalan seans takibi, randevu hatırlatması, personel takvimi ve kişisel verilerin korunmasına dikkat eden bir yapı olmalıdır. Yasal uyum süreçleri için ayrıca hukuk danışmanından destek alınmalıdır.",
      },
      {
        q: "Diyetisyenler randevu sistemi kullanmalı mı?",
        a: "Evet. Diyetisyen gelirinin büyük kısmı tekrar eden görüşmelerden gelir. Hatırlatma ve bir sonraki randevuyu önceden verme, danışanın takibi bırakmasını azaltır.",
      },
      {
        q: "SiriusPlan hangi sektörlerde kullanılabilir?",
        a: "Kuaför, güzellik salonu, nail stüdyosu, estetik merkezi ve diyetisyen gibi randevuyla çalışan hizmet işletmelerinde kullanılabilir. Kayıt sırasında işletme türünüzü seçersiniz.",
      },
    ],
  },
  {
    slug: "salon-stok-takibi-barkodla-urun-satisi",
    category: "Ciro",
    title: "Salon Stok Takibi ve Barkodla Ürün Satışı Rehberi",
    excerpt: "Şampuan, boya, bakım ürünü: salon stoğunu Excel'siz takip edin, barkodla saniyeler içinde satış yapın, biten ürünü önceden fark edin.",
    date: "15 Aralık 2026",
    isoDate: "2026-12-15",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
Raftaki şampuan, depodaki saç boyası, tezgâhta satılan bakım serumu... Salonların çoğunda ürün hem hizmette kullanılır hem müşteriye satılır, ama stok hâlâ "göz kararı" yönetilir. Sonuç tanıdıktır: boya tam randevu günü biter, satılan ürünün parası kasaya girmiş ama deftere yazılmamıştır, ay sonunda kâr hesabı tutmaz. Bu rehberde **salon stok takibini** ve **barkodla ürün satışını** pratik adımlarla anlatıyoruz.

## 1. Stok Takibi Salona Ne Kazandırır?

- **Randevu kaybını önler:** Boya ya da oksidan bittiği için ertelenen randevu, hem gelir hem müşteri güveni kaybıdır.
- **Gizli zararı görünür kılar:** Kaybolan, bozulan ya da kayıtsız kullanılan ürün, ölçülmedikçe fark edilmez.
- **Ürün satışından ek ciro sağlar:** Hizmet sonrası önerilen bakım ürünü, salonun en kolay ek gelir kaynağıdır.
- **Doğru kâr hesabı verir:** Ürünün alış ve satış fiyatı kayıtlı olunca hangi ürünün kazandırdığı netleşir.

## 2. Stokta Neleri Takip Etmelisiniz?

Her ürün için tutulması gereken temel bilgiler şunlardır:

| Bilgi | Neden önemli? |
|---|---|
| Ürün adı ve kategori | Boya, bakım, sarf malzemesi gibi grupları ayırmak için |
| Mevcut adet | Elde ne kaldığını anlık görmek için |
| Kritik stok eşiği | Bitmeden sipariş vermek için |
| Alış fiyatı | Stok değerini ve maliyeti hesaplamak için |
| Satış fiyatı | Kâr marjını görmek için |
| Barkod | Satışı ve sayımı hızlandırmak için |

**Örnek:** Bir saç bakım serumunu 250 ₺'ye alıp 400 ₺'ye satıyorsanız, ürün başına brüt kârınız 150 ₺'dir. Ayda 20 adet satış, 3.000 ₺ ek brüt kâr demektir; üstelik ek bir randevu saati gerektirmez.

## 3. Stok Yönetiminde En Sık Yapılan Hatalar

- **Sadece ay sonunda saymak:** Eksik ancak iş işten geçtikten sonra fark edilir.
- **Satışı deftere yazmayı unutmak:** Yoğun saatte yapılan satış kayda geçmez, kasa ile stok tutmaz.
- **Kritik eşik belirlememek:** Ürün "bir tane kaldı" denildiğinde sipariş verilir, tedarik gecikirse randevu aksar.
- **Alış fiyatını kaydetmemek:** Hangi ürünün gerçekten kâr bıraktığı bilinmez.
- **Gelir-gider ile stoğu ayrı yerlerde tutmak:** Aynı satış iki yere elle yazılır, biri mutlaka eksik kalır.

## 4. Barkodla Satış: Neden Daha Hızlı ve Hatasız?

Barkod, ürünü yazıyla aramak yerine tek okutmayla bulmanızı sağlar. Müşteri kasadayken ürün adını listede aramak, fiyatı hatırlamak ve adedi elle düşmek yerine barkodu okutursunuz; ürün, fiyatı ve stok bilgisi önünüze gelir. Bu hem satış süresini kısaltır hem yanlış ürünün düşülmesini önler.

Üründe barkod yoksa sorun değil: salona özel bir kod üretip etiket olarak yapıştırabilirsiniz. Böylece kendi hazırladığınız setler ya da açık satılan ürünler de aynı hızla satılır.

## 5. SiriusPlan'da Stok ve Barkodla Satış

SiriusPlan'ın **Stok** bölümü bu süreci tek ekranda toplar:

- Ürünü adı, mevcut adedi, **kritik stok eşiği**, alış ve satış fiyatıyla tanımlarsınız. Kritik seviyedeki ürünler listede ayrıca işaretlenir, toplam stok değeri üstte görünür.
- **"Barkodla Sat"** düğmesiyle telefonun ya da bilgisayarın kamerasını barkod okuyucu olarak kullanırsınız. Kamera kullanılamıyorsa kodu elle de girebilirsiniz.
- Barkodu olmayan ürün için sistem **salona özel bir kod üretir**; bu kodu etiket olarak yazdırıp ürüne yapıştırabilirsiniz.
- Satış kaydedildiğinde stoktan otomatik düşülür ve tutar **Gelir-Gider** sayfanıza gelir olarak işlenir. Stok girişi yaptığınızda ise alış tutarı gider olarak kaydedilir. Aynı işlemi iki yere yazmanız gerekmez.
- Bir ürün kritik eşiğin altına indiğinde size **bildirim** gelir; boya bitmeden siparişinizi verirsiniz.

Stok ve barkodla satış, Mini Lite dışındaki tüm planlarda kullanılabilir. Daha fazla ayrıntı için [özellikler sayfamıza](/ozellikler) göz atabilirsiniz.

## 6. Stok Düzenini Kurmak İçin 5 Adım

1. En çok kullandığınız ve sattığınız 15-20 ürünle başlayın; tüm depoyu ilk gün girmeye çalışmayın.
2. Her ürüne gerçekçi bir kritik eşik verin: tedarik süresi boyunca harcadığınız miktar kadar.
3. Alış ve satış fiyatlarını eksiksiz girin; kâr hesabı buna dayanır.
4. Barkodu olmayan ürünlere kod üretip etiketleyin.
5. Ayda bir kısa sayım yapın ve sistemdeki adetle karşılaştırın; fark varsa nedenini araştırın.

Ürün satışını hizmetle birleştirmek isterseniz, [seans paketi satışı rehberimiz](/blog/seans-paketi-satisi-takibi-guzellik-salonu) peşin gelir için tamamlayıcı fikirler sunar. Ciro ve vergi tarafı için de [KDV ve komisyon raporlama yazımıza](/blog/kdv-komisyon-raporlama-otomasyonu) bakabilirsiniz.

*Not: Ürün satışlarına ilişkin fatura ve vergi yükümlülükleri için muhasebecinize danışmanız gerekir.*

---

## Sonuç

Stok takibi, salonun görünmeyen giderlerini görünür hale getirir; barkodla satış ise ürün satışını hızlı ve kayıtlı yapar. SiriusPlan'da satış stoktan düşer, gelir olarak işlenir ve biten ürün için sizi önceden uyarır.

**14 gün ücretsiz deneyin, ilk ürünlerinizi bugün tanımlayın.**
    `,
    faq: [
      {
        q: "Salon stok takibi nasıl yapılır?",
        a: "Her ürün için mevcut adet, kritik stok eşiği, alış ve satış fiyatı kaydedilir. Kullanım ve satışlar düşülür, stok girişleri eklenir. SiriusPlan'da bu işlemler Stok bölümünden yapılır ve kritik seviyedeki ürünler ayrıca işaretlenir.",
      },
      {
        q: "Barkodu olmayan ürün nasıl satılır?",
        a: "SiriusPlan, barkodu olmayan ürün için salona özel bir kod üretir. Bu kod etiket olarak yazdırılıp ürüne yapıştırılır ve satışta okutulur. Kod elle de girilebilir.",
      },
      {
        q: "Barkod okutmak için ayrı bir cihaz gerekir mi?",
        a: "Gerekmez. SiriusPlan'da telefonun veya bilgisayarın kamerası barkod okuyucu olarak kullanılabilir. Kamera kullanılamıyorsa kod elle girilir.",
      },
      {
        q: "Ürün satışı gelir-gider kayıtlarına otomatik işlenir mi?",
        a: "Evet. SiriusPlan'da stoktan yapılan satış Gelir-Gider sayfasına gelir olarak, alış fiyatıyla yapılan stok girişi ise gider olarak kaydedilir.",
      },
      {
        q: "Stok ve barkodla satış hangi planlarda var?",
        a: "Stok takibi ve barkodla satış Mini Lite dışındaki tüm SiriusPlan planlarında kullanılabilir. 14 gün ücretsiz deneme ile test edebilirsiniz.",
      },
    ],
  },
  {
    slug: "online-randevu-linki-qr-kod-google-instagram",
    category: "Büyüme",
    title: "Online Randevu Linki ve QR Kod: Müşteriye Her Kanaldan Randevu Aldırma Rehberi",
    excerpt: "Google Haritalar, Instagram, WhatsApp ve salon kapısı: tek bir randevu linkini doğru yerlere koyarak telefon trafiğini azaltın, 7/24 randevu alın.",
    date: "28 Aralık 2026",
    isoDate: "2026-12-28",
    readTime: "6 dk",
    author: "SiriusPlan Ekibi",
    content: `
Müşteri salonunuzu Google Haritalar'da bulur, Instagram'da işlerinize bakar, WhatsApp'tan "yarın boş saat var mı?" diye yazar. Her kanalda ayrı ayrı cevap yetiştirmek, özellikle yoğun saatlerde mümkün değildir; cevapsız kalan her mesaj da başka bir salona giden bir randevudur. Çözüm basit: **tek bir online randevu linki** oluşturup bu linki müşterinin sizi bulduğu her noktaya yerleştirmek. Bu rehberde linki nereye, nasıl koyacağınızı adım adım anlatıyoruz.

## 1. Online Randevu Linki Neden Önemli?

- **7/24 randevu:** Müşteri gece 23.00'te de boş saatleri görüp randevusunu alır; sizin telefona bakmanız gerekmez.
- **Daha az mesaj trafiği:** "Hangi saatler boş?", "Fiyat ne kadar?" soruları linkte cevaplanır.
- **Çift randevu riski yok:** Sistem dolu saatleri göstermez, çakışma kontrolü otomatik yapılır.
- **Ölçülebilir büyüme:** Hangi kanaldan ne kadar randevu geldiğini görmek, pazarlama emeğinizi doğru yere harcamanızı sağlar.

## 2. Linki Koymanız Gereken 6 Yer

| Kanal | Nereye eklenir? | Neden önemli? |
|---|---|---|
| Google İşletme Profili | "Randevu" / web sitesi bağlantısı alanı | Haritada sizi arayan müşteri tek dokunuşla randevu alır |
| Instagram | Profil biyografisindeki bağlantı | Takipçiyi işlerinizi gördüğü anda müşteriye çevirir |
| WhatsApp Business | Profil bağlantısı ve hızlı yanıtlar | "Boş saat var mı?" mesajına tek mesajla cevap verirsiniz |
| Salon kapısı ve tezgâh | Basılı QR kod | Önünden geçen ya da çıkışta bir sonraki randevuyu almak isteyen müşteri için |
| Kartvizit ve broşür | QR kod + kısa link | Basılı materyal randevuya dönüşür |
| E-posta ve SMS imzası | Metin bağlantı | Her yazışma randevu fırsatı olur |

## 3. Google İşletme Profili'ne Randevu Linki Ekleme

Yerel aramalarda müşterinin sizi ilk gördüğü yer çoğu zaman Google Haritalar'dır. İşletme profilinizi yönetirken bağlantılar bölümünde randevu ya da web sitesi alanına online randevu linkinizi ekleyin. Böylece "yakınımdaki kuaför" araması yapan biri, sizi aramadan doğrudan boş saatinizi seçebilir.

**İpucu:** Profilinizdeki çalışma saatlerinin, randevu sisteminizdeki saatlerle aynı olduğundan emin olun. Haritada "açık" görünüp randevuda boş saat göstermeyen bir salon güven kaybettirir.

## 4. Instagram ve WhatsApp'ta Linki Doğru Kullanmak

- **Biyografi:** "Randevu için 👇" gibi kısa bir çağrıyla linki biyografiye ekleyin. Hikâyelerde bağlantı çıkartmasıyla aynı linki tekrar hatırlatın.
- **Gönderi açıklaması:** Öncesi-sonrası paylaşımlarında "Bu hizmet için randevu linki biyografide" demek, ilgiyi anında yönlendirir.
- **WhatsApp hızlı yanıt:** Sık gelen "boş saat" sorusuna linki içeren hazır bir yanıt kaydedin. Müşteri saatleri kendisi seçer, siz yalnızca onaylarsınız.

DM'lere otomatik yanıt tarafını merak ediyorsanız [Instagram'dan otomatik randevu rehberimize](/blog/instagram-otomatik-randevu-kurulum) göz atabilirsiniz.

## 5. QR Kod: Basılı Dünyadan Randevuya

QR kod, fiziksel temas noktalarını online randevuya bağlar. Müşteri telefonunun kamerasını açar, kodu okutur ve randevu sayfanız açılır; uygulama indirmesi gerekmez.

QR kodu şu noktalarda kullanabilirsiniz:

1. **Salon kapısı veya vitrin:** Kapalı saatlerde önünden geçen biri bile randevu alabilir.
2. **Kasa / tezgâh:** Hizmet sonrası "bir sonraki randevunuzu şimdi alın" demek için en doğru an.
3. **Ayna kenarı:** Bekleyen müşteri işlemini beklerken bir sonraki randevuyu planlar.
4. **Kartvizit ve broşür:** Basılı materyalin ölçülebilir bir işe yaramasını sağlar.

**Not:** QR kodu baskıya göndermeden önce birkaç farklı telefonla okutup test edin ve kodu çok küçük basmayın.

## 6. SiriusPlan'da Randevu Linki ve QR Kod

SiriusPlan'da her işletmenin kendine ait bir randevu linki vardır (ör. siriplan.com/r/salon-adiniz):

- **Ayarlar** sayfasında linki tek dokunuşla kopyalayabilir ya da paylaşabilirsiniz.
- Aynı yerde linkinizin **QR kodu** hazır gelir; indirip basabilir, salonunuzda asabilirsiniz.
- Online randevuyu tamamen açıp kapatabilir, **hangi hizmetlerin internetten alınabileceğini** seçebilirsiniz.
- Müşteri boş saatleri görür, hizmetini ve (varsa) uzmanını seçer, randevusunu oluşturur. Onayladığı KVKK metniyle birlikte müşteri listenize otomatik eklenir.
- Pro ve Business planlarında **Website Modu** ile bu sayfayı kendi renkleriniz, kapak görseliniz, hizmet fotoğraflarınız, konum ve iletişim bilgilerinizle mini bir web sitesine dönüştürebilirsiniz. Ayrı bir site yaptırmanız gerekmez.

Daha fazla ayrıntı için [özellikler sayfamıza](/ozellikler) bakabilirsiniz.

## 7. Linkten Gelen Randevuyu Gerçek Müşteriye Çevirmek

Link randevuyu getirir; müşterinin gerçekten gelmesi ise sonraki adımlara bağlıdır:

- **Hızlı onay:** Talep gelen randevuyu bekletmeden onaylayın; geç gelen onay, müşterinin başka yere yazmasına yol açar.
- **Hatırlatma:** Randevudan önce gönderilen otomatik hatırlatma, gelmeme oranını belirgin şekilde düşürür. Ayrıntılar için [no-show azaltma rehberimize](/blog/randevu-no-show-azaltma) bakabilirsiniz.
- **Boş saatleri doldurma:** İptal olan saatler için [bekleme listesi rehberimiz](/blog/randevu-bekleme-listesi-bos-saat-doldurma) pratik bir yöntem sunar.

---

## Sonuç

Müşteri sizi nerede bulursa bulsun, randevu almak bir dokunuş uzaklıkta olmalı. Tek bir online randevu linkini Google İşletme Profili'ne, Instagram biyografisine, WhatsApp'a ve basılı QR koda yerleştirdiğinizde telefon trafiği azalır, gece gelen talepler de kaybolmaz. SiriusPlan'da link ve QR kod hesabınızı açtığınız anda hazırdır.

**14 gün ücretsiz deneyin, randevu linkinizi bugün paylaşmaya başlayın.**
    `,
    faq: [
      {
        q: "Online randevu linki nedir?",
        a: "Müşterinin işletmenizin boş saatlerini görüp kendi randevusunu oluşturabildiği web sayfasının adresidir. Instagram, WhatsApp, Google İşletme Profili gibi kanallarda paylaşılır ve 7/24 randevu almayı sağlar.",
      },
      {
        q: "Google İşletme Profili'ne randevu linki nasıl eklenir?",
        a: "İşletme profilinizi yönetirken bağlantılar bölümündeki randevu ya da web sitesi alanına online randevu linkinizi yazmanız yeterlidir. Böylece Google Haritalar'da sizi bulan müşteri doğrudan randevu sayfanıza ulaşır.",
      },
      {
        q: "Randevu linki için QR kod nasıl oluşturulur?",
        a: "SiriusPlan'da Ayarlar sayfasında randevu linkinizin QR kodu hazır gelir. Kodu indirip salon kapısına, tezgâha veya kartvizite basabilirsiniz; müşteri telefon kamerasıyla okutarak randevu sayfanıza ulaşır.",
      },
      {
        q: "Müşteri randevu linkinden hangi hizmetleri seçebilir?",
        a: "Hangi hizmetlerin online alınabileceğine siz karar verirsiniz. SiriusPlan'da online randevuyu tamamen açıp kapatabilir, internetten alınacak hizmetleri tek tek seçebilirsiniz.",
      },
      {
        q: "Ayrı bir web sitesine ihtiyacım var mı?",
        a: "Gerekmez. SiriusPlan'ın Pro ve Business planlarındaki Website Modu ile randevu sayfanızı renkleriniz, kapak görseliniz, hizmet fotoğraflarınız ve iletişim bilgilerinizle mini bir web sitesi gibi kullanabilirsiniz.",
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
