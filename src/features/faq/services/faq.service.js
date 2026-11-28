import { createClient } from "@supabase/supabase-js";

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Ambil FAQ terbaru yang dipublikasikan (untuk Beranda, maks 6).
 */
export async function getLatestFaqs(limit = 6) {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, order_num, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data;
}

/**
 * Ambil semua FAQ yang dipublikasikan (untuk halaman /faq).
 */
export async function getPublishedFaqs() {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, order_num, created_at")
    .eq("published", true)
    .order("order_num", { ascending: true })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (error || !data) return [];
  return data;
}
