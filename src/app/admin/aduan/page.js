import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_ADUAN_LINKS } from "@/features/aduan-vokasi/services/aduan.service";
import AduanManager from "./AduanManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kelola Aduan Vokasi | Admin" };

export default async function AdminAduanPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase.from("aduan_links").select("*");

  const rows = (data && data.length > 0 ? data : DEFAULT_ADUAN_LINKS).map((row, idx) => {
    const fallback = DEFAULT_ADUAN_LINKS.find((d) => d.type === row.type);
    return {
      id: row.id ?? null,
      type: row.type,
      title: row.title || fallback?.title || "",
      description: row.description ?? fallback?.description ?? "",
      note: row.note ?? fallback?.note ?? "",
      button_label: row.button_label || fallback?.button_label || "Buka Formulir",
      form_url: row.form_url || "",
      sort_order: Number.isFinite(Number(row.sort_order))
        ? Number(row.sort_order)
        : fallback?.sort_order ?? idx + 1,
      active: row.active !== false,
    };
  });

  rows.sort((a, b) => a.sort_order - b.sort_order || (a.id ?? 0) - (b.id ?? 0));

  return <AduanManager initialLinks={rows} loadError={error?.message} />;
}
