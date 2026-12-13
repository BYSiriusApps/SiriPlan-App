import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// NOT: Content-Security-Policy artık BURADA DEĞİL, src/proxy.ts'te üretiliyor
// (bkz. src/lib/csp.ts). Sebep: panel sayfaları istek başına bir nonce
// gerektiriyor ve nonce ancak çalışma zamanında üretilebilir. Politikanın
// hem burada hem proxy'de tanımlanması tarayıcıya iki ayrı CSP başlığı
// gönderirdi; tarayıcı bu durumda ikisinin kesişimini uygular ve teşhisi çok
// zor kırılmalar çıkar. Aşağıdaki başlıklar nonce'tan bağımsız oldukları için
// burada kalmaya devam ediyor.
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// Permissions-Policy yola göre değişir, bu yüzden securityHeaders'tan ayrı:
//  - Varsayılan (pazarlama, /r/[slug] müşteri sayfaları, API): mikrofon TAMAMEN
//    kapalı. Bu yüzeylerin hiçbiri getUserMedia çağırmıyor.
//  - Yalnızca /dashboard/*: mikrofon=(self) + kamera=(self) — sesli randevu
//    (Web Speech API / getUserMedia) ve barkodla stok satışı (kamera + barkod
//    tarama) sadece kendi origin'imizde çalışabilsin. Cross-origin iframe'ler
//    yine erişemez ve tarayıcı izin penceresi yine kullanıcıya sorar.
// NOT: `microphone=()` / `camera=()` genel değerken tarayıcı getUserMedia'yı
// sessizce reddediyor, izin penceresi HİÇ açılmıyor ve site Chrome ayarları
// listesinde bile görünmüyordu (bkz. 28 Ağu mikrofon düzeltmesi — kamera aynı).
const PERMISSIONS_POLICY_DEFAULT =
  "camera=(), microphone=(), geolocation=(), interest-cohort=()";
const PERMISSIONS_POLICY_DASHBOARD =
  "camera=(self), microphone=(self), geolocation=(), interest-cohort=()";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // `X-Powered-By: Next.js` başlığını kaldırır. Tek başına bir açık değil ama
  // saldırganın hangi framework/sürüm ailesine karşı olduğunu ücretsiz
  // öğrenmesini engeller (bilinen CVE'lerin hedefli denenmesi).
  poweredByHeader: false,
  // next-intl@3.26.5 writes to experimental.turbo (Next.js 15 path).
  // Next.js 16 moved Turbopack config to the top-level `turbopack` key,
  // so we add the alias here explicitly to make getMessages() work at runtime.
  turbopack: {
    resolveAlias: {
      "next-intl/config": "./src/i18n/request.ts",
    },
  },
  // Next 16.1+ turned on Turbopack's persistent dev cache by default
  // (writes/compacts a SQLite db under .next/dev/cache/turbopack on every
  // run). Proje dizini bulut senkronlu bir sürücüde (D:) olduğu için bu
  // yazma/compaction trafiği "Slow filesystem detected" uyarısına ve
  // dakikalarca süren ilk derlemelere yol açıyor — kazandırdığından fazlasına
  // mal oluyor. Yerel/senkronsuz bir sürücüye taşınana kadar kapalı tutuyoruz.
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    remotePatterns: [
      { hostname: "*.supabase.co" },
      { hostname: "lh3.googleusercontent.com" },
    ],
  },
  // /api/docs/presentation çalışma zamanında docs/ altındaki HTML dosyasını
  // fs ile okuyor. NFT tracer process.cwd() ile kurulan yolu göremediği için
  // dosya Vercel serverless paketine girmez ve uçta 404'e düşerdi — açıkça
  // pakete dahil ediyoruz.
  outputFileTracingIncludes: {
    "/api/docs/presentation": ["./docs/kullanim-kilavuzu-sunum.html"],
  },
  // www.siriplan.com apex'e yönlendirilmeden aynı içeriği 200 ile sunuyordu —
  // canonical etiketi de hiçbir sayfada yoktu, yani Google iki barındırılan
  // kopya arasında hangisinin asıl olduğuna dair sinyal alamıyordu (GSC
  // indeksleme sorununun kök nedeni). apex'i tek gerçek köken yapıyoruz.
  async redirects() {
    return [
      {
        // assetlinks.json hariç: Android uygulama bağlantı doğrulaması (Play
        // "Derin bağlantılar") yönlendirme takip etmez; manifest'te host
        // www.siriplan.com olduğundan bu dosya www'da 200 ile sunulmalı.
        source: "/:path((?!\\.well-known/assetlinks\\.json$).*)",
        has: [{ type: "host", value: "www.siriplan.com" }],
        destination: "https://siriplan.com/:path*",
        permanent: true,
      },
      {
        // WhatsApp/e-posta bildirimlerindeki satın alma linkleri (deneme bitiyor,
        // ödeme alınamadı, mesaj kotası). `sp_app=0`: Android'de uygulamayı bir
        // kez açmış kullanıcının Chrome'una bulaşan `sp_app=1` çerezini temizler
        // (yoksa /auth/plan-sec native kilidine takılıp panele atılıyordu);
        // gerçek uygulamanın içinde proxy.ts bunu yok sayar. Şablonlar bu kısa
        // adresleri kullanır ki hedef değişirse Meta'ya yeniden onay gerekmesin.
        // Geçici (307): hedef ileride değişebilir.
        source: "/plan-sec",
        destination: "/auth/plan-sec?sp_app=0&sp_lang=tr",
        permanent: false,
      },
      {
        source: "/abonelik",
        destination: "/dashboard/abonelik?sp_app=0&sp_lang=tr",
        permanent: false,
      },
      // Dile özel kısa linkler (EN/RU/AR/DE/ES WhatsApp şablonları). `sp_lang`
      // proxy.ts'te NEXT_LOCALE çerezini yazar → sayfa mesajın dilinde açılır
      // (aksi halde Türkiye IP'sinden açılan link Türkçe gösteriliyordu).
      {
        source: "/:lang(en|ru|ar|de|es)/subscription",
        destination: "/dashboard/abonelik?sp_app=0&sp_lang=:lang",
        permanent: false,
      },
      {
        source: "/:lang(en|ru|ar|de|es)/choose-plan",
        destination: "/auth/plan-sec?sp_app=0&sp_lang=:lang",
        permanent: false,
      },
      {
        source: "/:lang(en|ru|ar|de|es)/guide",
        destination: "/dashboard/rehber?sp_lang=:lang",
        permanent: false,
      },
      {
        source: "/:lang(en|ru|ar|de|es)/features",
        destination: "/:lang/ozellikler",
        permanent: false,
      },
      {
        source: "/:lang(en|ru|ar|de|es)/download",
        destination: "/:lang/indir",
        permanent: false,
      },
      {
        // Paylaşılabilir kısa adres: /sunum → statik müşteri sunumu. Redirect, proxy'den
        // (ve onun nonce'lu CSP'sinden) ÖNCE çalışır; sunum.html satır içi stil/script
        // kullandığı için proxy üzerinden sunulmamalı. Geçici (307): adres ileride değişebilir.
        source: "/sunum",
        destination: "/sunum.html",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...securityHeaders,
          { key: "Permissions-Policy", value: PERMISSIONS_POLICY_DEFAULT },
        ],
      },
      {
        // Aynı yolu eşleyen SON header kazanır (Next.js davranışı) — /dashboard/*
        // altında mikrofonu (self) olarak geçersiz kılar, başka her yerde kapalı kalır.
        source: "/dashboard/:path*",
        headers: [
          { key: "Permissions-Policy", value: PERMISSIONS_POLICY_DASHBOARD },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
