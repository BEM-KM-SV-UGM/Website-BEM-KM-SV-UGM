import { createClient } from "@supabase/supabase-js";

export const DEFAULT_CARD_NOTE =
  "Setiap data dan masukan yang dikirimkan dijaga kerahasiaannya dan digunakan untuk peningkatan layanan mahasiswa Sekolah Vokasi UGM.";

export const DEFAULT_ADUAN_LINKS = [
  {
    type: "survey",
    title: "Survei Kepuasan Mahasiswa",
    description:
      "Survei berkala untuk mengukur kepuasan mahasiswa Sekolah Vokasi terhadap fasilitas kampus, kebijakan akademik, serta kinerja BEM KM SV UGM.",
    note: "Data responden dijamin kerahasiaannya dan digunakan untuk perbaikan layanan mahasiswa.",
    button_label: "Isi Form Survei",
    form_url: "",
    sort_order: 1,
    active: true,
  },
  {
    type: "report",
    title: "Aduan & Aspirasi Mahasiswa",
    description:
      "Layanan penerimaan aspirasi, pengaduan fasilitas, kendala biaya kuliah/UKT, dan advokasi akademik mahasiswa Sekolah Vokasi UGM.",
    note: "Aduan akan ditindaklanjuti langsung oleh Kementerian Advokasi dan Kesejahteraan Mahasiswa.",
    button_label: "Kirim Aduan",
    form_url: "",
    sort_order: 2,
    active: true,
  },
];

function getPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function mergeWithDefault(row, index) {
  const fallback = DEFAULT_ADUAN_LINKS.find((d) => d.type === row.type);
  const rawNote = String(row.note ?? "").trim();
  return {
    id: row.id ?? null,
    type: row.type,
    title: row.title || fallback?.title || "Formulir Layanan",
    description: row.description ?? fallback?.description ?? "",
    note: rawNote || fallback?.note || DEFAULT_CARD_NOTE,
    button_label: "Buka Formulir",
    form_url: row.form_url || "",
    sort_order: Number.isFinite(Number(row.sort_order))
      ? Number(row.sort_order)
      : fallback?.sort_order ?? index + 1,
    active: row.active !== false,
  };
}

/**
 * Ambil semua formulir layanan Aduan Vokasi dari DB (modular & terurut).
 */
export async function getAduanLinks({ includeInactive = false } = {}) {
  const supabase = getPublicClient();
  const { data, error } = await supabase.from("aduan_links").select("*");

  if (error || !data || data.length === 0) {
    return DEFAULT_ADUAN_LINKS;
  }

  const normalized = data
    .map((row, idx) => mergeWithDefault(row, idx))
    .sort((a, b) => a.sort_order - b.sort_order || (a.id ?? 0) - (b.id ?? 0));

  return includeInactive ? normalized : normalized.filter((item) => item.active);
}
