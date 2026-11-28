import { createClient } from "@supabase/supabase-js";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";

const PLACEHOLDER = "/images/news/placeholder.svg";

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function mapArticle(row) {
  const paragraphs = Array.isArray(row.content)
    ? row.content
    : String(row.content || "")
        .split(/\r?\n\r?\n|\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    division: row.division || "",
    ministry: row.ministry || null,
    excerpt: row.excerpt || "",
    content: paragraphs,
    thumbnail: row.thumbnail_url || PLACEHOLDER,
    featured: Boolean(row.featured),
    date: row.published_at || row.created_at,
  };
}

export async function getArticles({ query = "" } = {}) {
  const supabase = getPublicClient();
  let req = supabase
    .from("articles")
    .select("*")
    .eq("published", true)
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (query) {
    req = req.or(`title.ilike.%${query}%,excerpt.ilike.%${query}%`);
  }

  const { data, error } = await req;
  if (error || !data) return [];
  return data.map(mapArticle);
}

// Artikel unggulan untuk hero carousel (fallback ke artikel terbaru jika belum ada yang ditandai featured).
export async function getFeaturedArticles(limit = 5) {
  const all = await getArticles();
  const featured = all.filter((a) => a.featured);
  return (featured.length > 0 ? featured : all).slice(0, limit);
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
    .select("*")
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
