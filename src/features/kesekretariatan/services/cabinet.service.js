import { createClient } from "@supabase/supabase-js";

const DEFAULT_HERO = "/images/Kesekretariatan/hero.jpg";

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function mapCabinet(row) {
  const reports = row.cabinet_reports || [];
  const mid = reports.find((r) => r.type === "mid_year");
  const end = reports.find((r) => r.type === "end_year");
  const yearNum = Number(row.year) || new Date().getFullYear();

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    year: String(yearNum),
    period: `${yearNum - 1}/${yearNum}`,
    status: row.active ? "Kabinet Aktif" : "Kabinet Arsip",
    active: Boolean(row.active),
    heroImage: row.hero_image_url || DEFAULT_HERO,
    logo: row.logo_url || null,
    videoUrl: row.video_url || null,
    description: row.direction || "",
    vision: row.vision || "",
    missions: Array.isArray(row.mission) ? row.mission : [],
    lpj: {
      midYear: mid ? { fileUrl: mid.file_url } : null,
      endYear: end ? { fileUrl: end.file_url } : null,
    },
  };
}

export async function getCabinets() {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("cabinets")
    .select("*, cabinet_reports(id, type, file_url)")
    .eq("published", true)
    .is("deleted_at", null)
    .order("active", { ascending: false })
    .order("year", { ascending: false });

  if (error || !data) return [];
  return data.map(mapCabinet);
}

export async function getCabinetBySlug(slug) {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("cabinets")
    .select("*, cabinet_reports(id, type, file_url)")
    .eq("slug", slug)
    .eq("published", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;
  return mapCabinet(data);
}
