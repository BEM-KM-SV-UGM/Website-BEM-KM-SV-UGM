"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { deleteFromImageKit, uploadToImageKit } from "@/lib/uploadImage";
import { requireActionRole } from "@/lib/auth";
import { validateHttpUrl } from "@/lib/security";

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
    description: "",
    category_id: categoryId ? Number(categoryId) : null,
  };

  let oldImageId = null;
  if (id) {
    const { data: existing } = await supabase
      .from("gallery_items")
      .select("image_id")
      .eq("id", Number(id))
      .maybeSingle();
    oldImageId = existing?.image_id || null;
  }

  let uploaded;
  try {
    uploaded = await uploadToImageKit(formData.get("image"), "/bem-km-sv/gallery/");
  } catch (err) {
    return { error: err?.message || "Gagal mengunggah gambar." };
  }

  const selectedUrlRaw = String(formData.get("selected_image_url") || "").trim();
  if (uploaded) {
    payload.image_url = uploaded.url;
    payload.image_id = uploaded.fileId;
  } else if (selectedUrlRaw) {
    const urlCheck = validateHttpUrl(selectedUrlRaw, {
      required: true,
      label: "Foto dari artikel",
    });
    if (urlCheck.error) return { error: urlCheck.error };
    payload.image_url = urlCheck.value;
    payload.image_id = null;
  } else if (!id) {
    return { error: "Pilih foto dari header artikel atau unggah file foto." };
  }

  const query = id
    ? supabase.from("gallery_items").update(payload).eq("id", Number(id))
    : supabase.from("gallery_items").insert(payload);

  const { error } = await query;
  if (error) {
    if (uploaded?.fileId) await deleteFromImageKit(uploaded.fileId);
    return { error: error.message };
  }

  if (uploaded?.fileId && oldImageId && oldImageId !== uploaded.fileId) {
    await deleteFromImageKit(oldImageId);
  }

  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  return { ok: true };
}

export async function deleteGalleryItem(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("gallery_items")
    .select("image_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("gallery_items")
    .update({ deleted_at: new Date().toISOString(), image_id: null })
    .eq("id", id);
  if (error) return { error: error.message };

  if (existing?.image_id) {
    await deleteFromImageKit(existing.image_id);
  }

  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  return { ok: true };
}
