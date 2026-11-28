import { createClient } from "@supabase/supabase-js";

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Ambil semua aduan_links dari DB.
 * Returns array of { type, title, description, form_url }.
 */
export async function getAduanLinks() {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("aduan_links")
    .select("type, title, description, form_url")
    .order("type");

  if (error || !data) return [];
  return data;
}
