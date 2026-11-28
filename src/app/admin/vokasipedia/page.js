import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import VokasipediaManager from "./VokasipediaManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kelola Vokasipedia | Admin" };

export default async function AdminVokasipediaPage() {
  const { user, profile } = await requireAdmin(["super_admin", "admin", "editor"]);
  const supabase = await createClient();

  let query = supabase
    .from("articles")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (profile.role === "editor") {
    query = query.eq("created_by", user.id);
  }

  const { data, error } = await query;

  return (
    <VokasipediaManager
      initialArticles={data || []}
      profile={profile}
      loadError={error?.message}
    />
  );
}
