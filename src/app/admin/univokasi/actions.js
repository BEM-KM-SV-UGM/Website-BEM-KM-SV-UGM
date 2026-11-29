"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";
import { validateHttpUrl } from "@/lib/security";

export async function saveUnivokasiSection(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const urlCheck = validateHttpUrl(formData.get("external_url"), {
    required: false,
    label: "Tautan eksternal",
  });
  if (urlCheck.error) return { error: urlCheck.error };

  const supabase = await createClient();
  const section = formData.get("section");
  const { error } = await supabase.from("univokasi_contents").upsert(
    {
      section,
      content: {
        title: formData.get("title"),
        description: formData.get("description"),
        external_url: urlCheck.value,
      },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "section" }
  );
  if (error) return { error: error.message };
  revalidatePath("/admin/univokasi");
  return { ok: true };
}
