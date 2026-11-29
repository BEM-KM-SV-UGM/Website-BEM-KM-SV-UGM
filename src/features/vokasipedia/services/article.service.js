import { createClient } from "@supabase/supabase-js";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import {
  sanitizeDocumentationPhotos,
  sanitizeInvolvedPeople,
} from "@/lib/articleMedia";
import { resolveArticleExcerpt } from "@/lib/articleContent";

const PLACEHOLDER = "/images/news/placeholder.svg";

const ARTICLE_SUMMARY_COLUMNS =
  "id, slug, title, author, excerpt, content, thumbnail_url, division, divisions, ministry, involved_people, featured, published_at, created_at, updated_at";

const ARTICLE_LIST_COLUMNS = ARTICLE_SUMMARY_COLUMNS;

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function sanitizePostgrestSearch(raw) {
  return String(raw || "")
    .replace(/[,().%_*\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

function mapArticle(row) {
  const paragraphs = Array.isArray(row.content)
    ? row.content
    : String(row.content || "")
        .split(/\r?\n\r?\n|\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);

  const rawDivisions = Array.isArray(row.divisions) ? row.divisions : [];
  const divisions =
    rawDivisions.length > 0
      ? Array.from(new Set(rawDivisions.map((d) => String(d || "").trim()).filter(Boolean)))
      : [row.ministry, row.division].filter(Boolean);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    division: divisions[0] || row.division || "",
    divisions,
    ministry: row.ministry || null,
    excerpt: resolveArticleExcerpt(row.excerpt, row.content),
    content: paragraphs,
    thumbnail: row.thumbnail_url || PLACEHOLDER,
    involvedPeople: sanitizeInvolvedPeople(row.involved_people),
    documentationPhotos: sanitizeDocumentationPhotos(row.documentation_photos),
    featured: Boolean(row.featured),
    date: row.published_at || row.created_at,
    updatedAt: row.updated_at || null,
  };
}

export async function getArticles({ query = "" } = {}) {
  const supabase = getPublicClient();
  let req = supabase
    .from("articles")
    .select(ARTICLE_LIST_COLUMNS)
    .eq("published", true)
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  const safeQuery = sanitizePostgrestSearch(query);
  if (safeQuery) {
    req = req.or(`title.ilike.%${safeQuery}%,excerpt.ilike.%${safeQuery}%`);
  }

  const { data, error } = await req;
  if (error || !data) return [];
  return data.map(mapArticle);
}

// Ringkas untuk beranda: hanya ambil N artikel terbaru tanpa kolom content & dokumentasi (hemat egress Supabase).
export async function getLatestArticles(limit = 3) {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_SUMMARY_COLUMNS)
    .eq("published", true)
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data.map(mapArticle);
}

// Khusus sitemap: hanya ambil slug & timestamp (sangat ringan).
export async function getArticleSitemapEntries() {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("articles")
    .select("slug, updated_at, published_at, created_at")
    .eq("published", true)
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error || !data) return [];
  return data.map((row) => ({
    slug: row.slug,
    date: row.published_at || row.created_at,
    updatedAt: row.updated_at || null,
  }));
}

export function pickFeaturedArticles(allArticles = [], limit = 5) {
  const featured = allArticles.filter((a) => a.featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  const others = allArticles.filter((a) => !a.featured);
  return [...featured, ...others].slice(0, limit);
}

// Artikel unggulan untuk hero carousel (prioritaskan featured, lalu lengkapi dengan artikel terbaru hingga limit).
export async function getFeaturedArticles(limit = 5) {
  const all = await getArticles();
  return pickFeaturedArticles(all, limit);
}

export async function getArticleBySlug(slug) {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;

  const { data: relatedRows } = await supabase
    .from("articles")
    .select(ARTICLE_SUMMARY_COLUMNS)
    .eq("published", true)
    .is("deleted_at", null)
    .neq("id", data.id)
    .order("created_at", { ascending: false })
    .limit(3);

  return {
    ...mapArticle(data),
    relatedArticles: (relatedRows || []).map(mapArticle),
  };
}

// Opsi dropdown filter (Pengurus Inti + 5 Biro + 8 Kementerian).
export async function getDivisions() {
  return BEM_DIVISIONS;
}
