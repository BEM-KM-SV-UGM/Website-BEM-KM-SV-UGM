import { getArticleSitemapEntries } from "@/features/vokasipedia/services/article.service";
import { getCabinets } from "@/features/kesekretariatan/services/cabinet.service";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const STATIC_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/vokasipedia", priority: 0.9, changeFrequency: "daily" },
  { path: "/kesekretariatan", priority: 0.7, changeFrequency: "monthly" },
  { path: "/uni-vokasi/keluarga-mahasiswa", priority: 0.6, changeFrequency: "monthly" },
  { path: "/uni-vokasi/bso", priority: 0.6, changeFrequency: "monthly" },
  { path: "/galeri", priority: 0.6, changeFrequency: "weekly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/aduan-vokasi", priority: 0.5, changeFrequency: "monthly" },
];

export default async function sitemap() {
  const [articles, cabinets] = await Promise.all([
    getArticleSitemapEntries().catch(() => []),
    getCabinets().catch(() => []),
  ]);

  const now = new Date();

  return [
    ...STATIC_ROUTES.map((r) => ({
      url: absoluteUrl(r.path),
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...articles.map((a) => ({
      url: absoluteUrl(`/vokasipedia/${a.slug}`),
      lastModified: new Date(a.updatedAt || a.date || now),
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...cabinets.map((c) => ({
      url: absoluteUrl(`/kesekretariatan/${c.slug}`),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    })),
  ];
}
