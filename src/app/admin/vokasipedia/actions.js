"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadToImageKit } from "@/lib/uploadImage";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { requireActionRole } from "@/lib/auth";

export async function saveArticle(formData) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  const { user, profile } = auth;
  const isEditor = profile.role === "editor";
  const supabase = await createClient();
  const id = formData.get("id");
  const title = String(formData.get("title") || "").trim();

  if (!title) {
    return { error: "Judul artikel wajib diisi." };
  }

  let division = String(formData.get("division") || "").trim();
  let author = String(formData.get("author") || "").trim();

  if (isEditor) {
    if (!profile.division || !BEM_DIVISIONS.includes(profile.division)) {
      return { error: "Akun editor Anda belum memiliki Biro / Kementerian. Hubungi Superadmin." };
    }
    if (id) {
      const { data: existing } = await supabase
        .from("articles")
        .select("id, created_by")
        .eq("id", Number(id))
        .maybeSingle();

      if (!existing || existing.created_by !== user.id) {
        return { error: "Anda hanya dapat mengedit artikel yang Anda buat sendiri." };
      }
    }
    division = profile.division;
    author = profile.username || "";
  } else {
    if (!BEM_DIVISIONS.includes(division)) {
      return { error: "Pilihan Biro / Kementerian tidak valid." };
    }
    if (!author) {
      author = profile.username || "Admin";
    }
  }

  const slug =
    String(formData.get("slug") || "").trim() ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const payload = {
    title,
    slug,
    author,
    division,
    ministry: null,
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    published: formData.get("published") === "on",
    updated_at: new Date().toISOString(),
  };

  if (payload.published && !id) {
    payload.published_at = new Date().toISOString();
  }
  if (!id) {
    payload.created_by = user.id;
  }

  const uploaded = await uploadToImageKit(formData.get("thumbnail"), "/bem-km-sv/articles/");
  if (uploaded) {
    payload.thumbnail_url = uploaded.url;
    payload.thumbnail_id = uploaded.fileId;
  }

  const query = id
    ? supabase.from("articles").update(payload).eq("id", Number(id))
    : supabase.from("articles").insert(payload);

  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/vokasipedia");
  revalidatePath("/");
  return { ok: true };
}

export async function togglePublishArticle(id, nextPublished) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  if (auth.profile.role === "editor") {
    const { data: existing } = await supabase
      .from("articles")
      .select("id, created_by")
      .eq("id", id)
      .maybeSingle();

    if (!existing || existing.created_by !== auth.user.id) {
      return { error: "Anda hanya dapat mengubah status artikel yang Anda buat sendiri." };
    }
  }

  const { error } = await supabase
    .from("articles")
    .update({
      published: nextPublished,
      published_at: nextPublished ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/vokasipedia");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteArticle(id) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  if (auth.profile.role === "editor") {
    const { data: existing } = await supabase
      .from("articles")
      .select("id, created_by")
      .eq("id", id)
      .maybeSingle();

    if (!existing || existing.created_by !== auth.user.id) {
      return { error: "Anda hanya dapat menghapus artikel yang Anda buat sendiri." };
    }
  }

  // Soft delete sesuai IA 5.2
  const { error } = await supabase
    .from("articles")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/vokasipedia");
  revalidatePath("/");
  return { ok: true };
}
