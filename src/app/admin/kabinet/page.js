import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import KabinetManager from "./KabinetManager";

export const metadata = { title: "Kelola Kabinet | Admin" };

export default async function AdminKabinetPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cabinets")
    .select("*, cabinet_reports(id, type, file_url, file_id)")
    .is("deleted_at", null)
    .order("year", { ascending: false });

  return <KabinetManager initialCabinets={data || []} loadError={error?.message} />;
}
