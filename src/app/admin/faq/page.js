import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import FaqManager from "./FaqManager";

export const metadata = { title: "Kelola FAQ | Admin" };

export default async function AdminFaqPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .order("order_num", { ascending: true })
    .order("id", { ascending: true });

  return <FaqManager initialFaqs={data || []} loadError={error?.message} />;
}
