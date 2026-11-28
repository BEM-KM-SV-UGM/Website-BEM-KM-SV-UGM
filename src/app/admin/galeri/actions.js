"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadToImageKit } from "@/lib/uploadImage";
import { requireActionRole } from "@/lib/auth";

export async function createGalleryCategory(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const name = formData.get("name")?.trim();
  if (!name) return { error: "Nama kategori wajib diisi." };
  const { error } = await supabase.from("gallery_categories").insert({ name });
  if (error) return { error: error.message };
  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  return { ok: true };
}

export async function saveGalleryItem(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const id = formData.get("id");
  const categoryId = formData.get("category_id");

  const payload = {
    name: formData.get("name"),
    description: formData.get("description") || "",
    category_id: categoryId ? Number(categoryId) : null,
  };

  const uploaded = await uploadToImageKit(formData.get("image"), "/bem-km-sv/gallery/");
  if (uploaded) {
    payload.image_url = uploaded.url;
    payload.image_id = uploaded.fileId;
  } else if (!id) {
    return { error: "File foto wajib diunggah." };
  }

  const query = id
    ? supabase.from("gallery_items").update(payload).eq("id", Number(id))
    : supabase.from("gallery_items").insert(payload);

  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  return { ok: true };
}

export async function deleteGalleryItem(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from("gallery_items")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  return { ok: true };
}
