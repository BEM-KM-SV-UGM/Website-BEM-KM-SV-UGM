import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import UnivokasiManager from "./UnivokasiManager";

export const metadata = { title: "Kelola Uni Vokasi | Admin" };

export default async function AdminUnivokasiPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase.from("univokasi_contents").select("*");
  return <UnivokasiManager initialRows={data || []} loadError={error?.message} />;
}
