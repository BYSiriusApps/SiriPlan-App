import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { blogPosts, getBlogPost } from "@/lib/blog-posts";
import { buildAlternates, localizedUrl, SITE_BASE_URL } from "@/lib/seo/alternates";
import { LOCALES, type Locale } from "@/lib/i18n/resolve-locale";

type Params = { locale: string; slug: string };

/** Kategoriye göre gövde sonrası önerilen iç linkler — topical silo kurmak için. */
const CATEGORY_INTERNAL_LINKS: Record<string, { href: string; label: string }[]> = {
  "İpuçları": [
    { href: "/ozellikler", label: "Tüm SiriusPlan özellikleri" },
    { href: "/kategori/kuafor", label: "Kuaförler için SiriusPlan" },
  ],
  "AI & Teknoloji": [
    { href: "/entegrasyonlar", label: "WhatsApp & Instagram entegrasyonları" },
    { href: "/ozellikler", label: "AI asistan özellikleri" },
  ],
  "Müşteri Yönetimi": [
    { href: "/ozellikler", label: "Sadakat ve müşteri skoru özellikleri" },
    { href: "/kategori/guzellik", label: "Güzellik salonları için SiriusPlan" },
  ],
  "KVKK & Hukuk": [
    { href: "/kvkk", label: "KVKK aydınlatma metnimiz" },
    { href: "/guvenlik", label: "Güvenlik önlemlerimiz" },
  ],
  "Büyüme": [
    { href: "/entegrasyonlar", label: "Instagram entegrasyonu" },
    { href: "/kategori/nail", label: "Nail stüdyoları için SiriusPlan" },
  ],
  "Ciro": [
    { href: "/fiyatlar", label: "Planları ve fiyatları inceleyin" },
    { href: "/ozellikler", label: "Raporlama özellikleri" },
  ],
  "Personel Yönetimi": [
    { href: "/ozellikler", label: "Personel ve raporlama özellikleri" },
    { href: "/kategori/kuafor", label: "Kuaförler için SiriusPlan" },
  ],
  "Sektörler": [
    { href: "/kategori/nail", label: "Nail stüdyoları için SiriusPlan" },
    { href: "/kategori/estetik", label: "Estetik merkezleri için SiriusPlan" },
    { href: "/kategori/diyetisyen", label: "Diyetisyenler için SiriusPlan" },
  ],
};

/**
 * `[locale]` katmanının kendi `generateStaticParams`'ı yok — yalnızca
 * `{slug}` döndürmek Next.js'e locale×slug kombinasyonunu build-time'da tam
 * statik ürettiremiyor, ilk istekte next-intl'in dynamic API kullanımıyla
 * çakışan bir "fallback" render'a düşürüp DYNAMIC_SERVER_USAGE ile
 * çöküyordu (prod'da tüm blog yazıları 500 veriyordu). Tam çapraz çarpım
 * (`{locale, slug}`) vermek bunu build-time'da tamamen statik hale getirir.
 */
export async function generateStaticParams() {
  return LOCALES.flatMap((locale) => blogPosts.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const post = getBlogPost(slug);
  if (!post) return {};
  // Yazı içeriği yalnızca Türkçe: diğer dillerdeki URL'ler kopya içerik olmasın
  // diye canonical TR sürüme işaret eder, indekslenmez ve hreflang yayınlamaz.
  const isTr = locale === "tr";
  return {
    title: post.title,
    description: post.excerpt,
    alternates: isTr
      ? await buildAlternates(`/blog/${slug}`)
      : { canonical: localizedUrl(`/blog/${slug}`, "tr") },
    ...(isTr ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.isoDate,
      modifiedTime: post.updatedIso ?? post.isoDate,
      authors: [post.author],
      images: [{ url: `${SITE_BASE_URL}/og-image.png`, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [`${SITE_BASE_URL}/og-image.png`],
    },
  };
}

const CATEGORY_COLORS: Record<string, string> = {
  "İpuçları": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "AI & Teknoloji": "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  "Müşteri Yönetimi": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "KVKK & Hukuk": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  "Büyüme": "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  "Ciro": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  "Personel Yönetimi": "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  "Sektörler": "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
};

/** Ardışık "| a | b |" satırlarını gerçek <table> olarak üretir (ayırıcı "|---|" satırı atlanır). */
function renderTables(content: string): string {
  const lines = content.split("\n");
  const out: string[] = [];
  let i = 0;
  const isRow = (l: string) => /^\|.+\|\s*$/.test(l);
  while (i < lines.length) {
    if (isRow(lines[i])) {
      const block: string[] = [];
      while (i < lines.length && isRow(lines[i])) block.push(lines[i++]);
      const rows = block
        .filter((l) => !/^\|[\s:|-]+\|\s*$/.test(l))
        .map((l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()));
      const [head, ...body] = rows;
      const th = (c: string) => `<th class="border border-border bg-muted/40 px-3 py-2 text-left text-sm font-semibold">${c}</th>`;
      const td = (c: string) => `<td class="border border-border px-3 py-2 text-sm">${c}</td>`;
      out.push(
        `<div class="overflow-x-auto my-4"><table class="w-full border-collapse"><thead><tr>${head.map(th).join("")}</tr></thead><tbody>${body
          .map((r) => `<tr>${r.map(td).join("")}</tr>`)
          .join("")}</tbody></table></div>`,
      );
    } else {
      out.push(lines[i++]);
    }
  }
  return out.join("\n");
}

function markdownToHtml(content: string): string {
  return renderTables(content.trim())
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-8 mb-3">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-2">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^---$/gm, '<hr class="my-8 border-border" />')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-4">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="ml-5 list-disc text-sm leading-relaxed">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, '<ul class="space-y-1.5 my-4">$&</ul>')
    .replace(/^\| (.+) \|$/gm, (match) => {
      const cells = match.slice(1, -1).split(" | ");
      const isHeader = false;
      return `<tr>${cells.map((c) => `<td class="border border-border px-3 py-2 text-sm">${c.trim()}</td>`).join("")}</tr>`;
    })
    .replace(/(^✅.+$)/gm, '<p class="flex items-center gap-2 text-sm">$1</p>')
    .replace(/\n\n/g, '</p><p class="text-sm text-muted-foreground leading-relaxed my-3">')
    .replace(/^(.+)$/gm, (match) => {
      if (match.startsWith("<")) return match;
      return match;
    });
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug, locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const post = getBlogPost(slug);
  if (!post) notFound();
  const t = await getTranslations("blogPage");
  const locale = localeParam as Locale;

  const others = blogPosts.filter((p) => p.slug !== slug);
  const sameCategory = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  const relatedPosts = [...sameCategory, ...rest].slice(0, 2);
  const internalLinks = CATEGORY_INTERNAL_LINKS[post.category] ?? [];

  const postUrl = localizedUrl(`/blog/${slug}`, locale);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.isoDate,
    dateModified: post.updatedIso ?? post.isoDate,
    image: `${SITE_BASE_URL}/og-image.png`,
    inLanguage: "tr",
    mainEntityOfPage: postUrl,
    articleSection: post.category,
    author: {
      "@type": "Organization",
      "@id": "https://siriplan.com/#organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      "@id": "https://siriplan.com/#organization",
      name: "SiriusPlan",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_BASE_URL}/icons/icon-192x192.png`,
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "SiriusPlan", item: localizedUrl("/", locale) },
      { "@type": "ListItem", position: 2, name: "Blog", item: localizedUrl("/blog", locale) },
      { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
    ],
  };
  const faqJsonLd = post.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      {/* Header */}
      <section className="py-12 md:py-16 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            {t("backToBlog")}
          </Link>
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${CATEGORY_COLORS[post.category] || "bg-muted text-muted-foreground"}`}>
              {post.category}
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold mb-4 leading-snug">
            {post.title}
          </h1>
          <p className="text-muted-foreground text-base mb-6 leading-relaxed">
            {post.excerpt}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {post.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime} {t("readTimeSuffix")}
            </span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <div
            className="prose prose-sm max-w-none text-foreground"
            dangerouslySetInnerHTML={{
              __html: markdownToHtml(post.content),
            }}
          />
          {post.faq && post.faq.length > 0 && (
            <div className="mt-10 pt-6 border-t border-border">
              <h2 className="text-xl font-bold mb-4">Sık Sorulan Sorular</h2>
              <dl className="space-y-4">
                {post.faq.map((f) => (
                  <div key={f.q}>
                    <dt className="font-semibold text-sm">{f.q}</dt>
                    <dd className="text-sm text-muted-foreground leading-relaxed mt-1">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {internalLinks.length > 0 && (
            <div className="mt-8 pt-6 border-t border-border flex flex-wrap gap-3">
              {internalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-primary hover:underline underline-offset-4"
                >
                  {link.label} →
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 bg-primary/5 border-y border-primary/20">
        <div className="container mx-auto px-4 max-w-xl text-center">
          <h2 className="text-xl font-bold mb-3">{t("postCtaTitle")}</h2>
          <p className="text-sm text-muted-foreground mb-5">
            {t("postCtaSubtitle")}
          </p>
          <Link href="/auth/kayit">
            <Button className="bg-primary hover:bg-primary/90 gap-2">
              {t("postCtaButton")}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Related posts */}
      {relatedPosts.length > 0 && (
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-xl font-bold mb-6">{t("relatedPostsTitle")}</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  className="group p-5 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[related.category] || "bg-muted text-muted-foreground"}`}>
                      {related.category}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{related.readTime} {t("readTimeSuffix")}</span>
                  </div>
                  <h3 className="font-semibold text-sm leading-snug group-hover:text-primary transition-colors">
                    {related.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
