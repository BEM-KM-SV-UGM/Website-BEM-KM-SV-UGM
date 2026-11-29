import { siteConfig } from "@/config/site";

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url;
  return String(raw).replace(/\/+$/, "");
}

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

// Gambar OG harus absolut & bukan SVG placeholder.
export function resolveOgImage(thumbnail) {
  if (!thumbnail || /\.svg(\?|$)/i.test(thumbnail)) {
    return absoluteUrl("/icons/Logo.webp");
  }
  return absoluteUrl(thumbnail);
}

function truncate(text, max) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export function buildArticleDescription(article) {
  const base = article.excerpt || article.content?.[0] || "";
  return truncate(base, 160);
}

// Kata kunci: nama penulis, semua pihak terlibat, serta biro/kementerian,
// agar pencarian nama orang mengarah ke artikel ini.
export function buildArticleKeywords(article) {
  const people = (article.involvedPeople || []).map((p) => p.name);
  const divisions = article.divisions || [];
  const set = new Set(
    [
      article.title,
      article.author,
      ...people,
      ...divisions,
      "BEM KM SV UGM",
      "Sekolah Vokasi UGM",
      "Vokasipedia",
    ].filter(Boolean)
  );
  return Array.from(set);
}

export function buildArticleJsonLd(article) {
  const url = absoluteUrl(`/vokasipedia/${article.slug}`);
  const image = resolveOgImage(article.thumbnail);
  const people = article.involvedPeople || [];

  const publisher = {
    "@type": "Organization",
    "@id": `${getSiteUrl()}/#organization`,
    name: `${siteConfig.name} ${siteConfig.shortName}`.trim(),
    url: getSiteUrl(),
    logo: { "@type": "ImageObject", url: absoluteUrl("/icons/Logo.webp") },
  };

  const article_ = {
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: truncate(article.title, 110),
    description: buildArticleDescription(article),
    image: [image],
    datePublished: article.date || undefined,
    dateModified: article.updatedAt || article.date || undefined,
    inLanguage: "id-ID",
    keywords: buildArticleKeywords(article).join(", "),
    articleBody: (article.content || []).join("\n\n"),
    author: { "@type": "Person", name: article.author },
    contributor: people.map((p) => ({
      "@type": "Person",
      name: p.name,
      affiliation: { "@type": "Organization", name: p.division },
    })),
    mentions: people.map((p) => ({ "@type": "Person", name: p.name })),
    publisher,
    isPartOf: { "@type": "Blog", name: "Vokasipedia", url: absoluteUrl("/vokasipedia") },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: getSiteUrl() },
      { "@type": "ListItem", position: 2, name: "Vokasipedia", item: absoluteUrl("/vokasipedia") },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  };

  return { "@context": "https://schema.org", "@graph": [article_, breadcrumb] };
}

// Aman untuk disisipkan ke <script type="application/ld+json">.
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
