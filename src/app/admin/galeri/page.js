import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import GaleriManager from "./GaleriManager";

export const metadata = { title: "Kelola Galeri | Admin" };

export default async function AdminGaleriPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const [{ data: items, error }, { data: categories }] = await Promise.all([
    supabase
      .from("gallery_items")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("gallery_categories").select("*").order("name"),
  ]);

  return (
    <GaleriManager
      initialItems={items || []}
      categories={categories || []}
      loadError={error?.message}
    />
  );
}
