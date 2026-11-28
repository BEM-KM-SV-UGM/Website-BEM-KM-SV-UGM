import { createClient } from "@supabase/supabase-js";

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Ambil semua galeri item beserta kategorinya.
 * Returns { items, categories }
 */
export async function getGallery() {
  const supabase = getPublicClient();

  const [itemsRes, catsRes] = await Promise.all([
    supabase
      .from("gallery_items")
      .select("id, name, description, image_url, category_id, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("gallery_categories").select("id, name").order("name"),
  ]);

  return {
    items: itemsRes.data || [],
    categories: catsRes.data || [],
  };
}
