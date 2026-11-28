import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import AduanManager from "./AduanManager";

export const metadata = { title: "Kelola Aduan Vokasi | Admin" };

export default async function AdminAduanPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase.from("aduan_links").select("*");
  return <AduanManager initialLinks={data || []} loadError={error?.message} />;
}
