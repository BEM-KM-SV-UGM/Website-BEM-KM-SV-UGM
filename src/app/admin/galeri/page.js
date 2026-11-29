import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import GaleriManager from "./GaleriManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kelola Galeri | Admin" };

export default async function AdminGaleriPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const [{ data: items, error }, { data: categories }, { data: articles }] = await Promise.all([
    supabase
      .from("gallery_items")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("gallery_categories").select("*").order("name"),
    supabase
      .from("articles")
      .select("id, title, slug, thumbnail_url, division, created_at")
      .is("deleted_at", null)
      .not("thumbnail_url", "is", null)
      .order("created_at", { ascending: false })
      .limit(60),
  ]);

  const seenUrls = new Set();
  const articlePhotos = (articles || []).filter((a) => {
    const url = String(a.thumbnail_url || "").trim();
    if (!url || !/^https?:\/\//i.test(url) || seenUrls.has(url)) return false;
    seenUrls.add(url);
    return true;
  });

  return (
    <GaleriManager
      initialItems={items || []}
      categories={categories || []}
      articlePhotos={articlePhotos}
      loadError={error?.message}
    />
  );
}
