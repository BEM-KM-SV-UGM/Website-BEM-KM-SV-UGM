"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";
import { validateHttpUrl } from "@/lib/security";

export async function saveAduanLink(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const urlCheck = validateHttpUrl(formData.get("form_url"), {
    required: true,
    label: "Tautan formulir",
  });
  if (urlCheck.error) return { error: urlCheck.error };

  const supabase = await createClient();
  const type = formData.get("type");
  const { error } = await supabase.from("aduan_links").upsert(
    {
      type,
      title: formData.get("title"),
      description: formData.get("description"),
      form_url: urlCheck.value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "type" }
  );
  if (error) return { error: error.message };
  revalidatePath("/admin/aduan");
  revalidatePath("/aduan-vokasi");
  return { ok: true };
}
