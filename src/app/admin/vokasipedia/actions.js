"use server";

import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { deleteFromImageKit, uploadToImageKit } from "@/lib/uploadImage";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { requireActionRole } from "@/lib/auth";
import {
  sanitizeDocumentationPhotos,
  sanitizeInvolvedPeople,
} from "@/lib/articleMedia";

const MAX_TITLE_WORDS = 12;
const MIN_WIDTH = 1200;
const MIN_HEIGHT = 675;
const MAX_WIDTH = 3840;
const MAX_HEIGHT = 2160;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function parseJsonArray(raw) {
  try {
    const parsed = JSON.parse(String(raw || "[]"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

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

  const titleWordCount = title.split(/\s+/).filter(Boolean).length;
  if (titleWordCount > MAX_TITLE_WORDS) {
    return {
      error: `Judul artikel maksimal ${MAX_TITLE_WORDS} kata (saat ini ${titleWordCount} kata).`,
    };
  }

  const rawDivisions = formData
    .getAll("divisions")
    .map((d) => String(d || "").trim())
    .filter((d) => BEM_DIVISIONS.includes(d));

  let divisions = Array.from(new Set(rawDivisions));
  let division = divisions[0] || String(formData.get("division") || "").trim();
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
    divisions = Array.from(new Set([profile.division, ...divisions]));
    author = profile.username || "";
  } else {
    if (divisions.length === 0 && BEM_DIVISIONS.includes(division)) {
      divisions = [division];
    }
    if (divisions.length === 0) {
      return { error: "Pilih minimal 1 Biro / Kementerian yang terlibat." };
    }
    division = divisions[0];
    if (!author) {
      author = profile.username || "Admin";
    }
  }

  const involvedPeople = sanitizeInvolvedPeople(
    parseJsonArray(formData.get("involved_people_json"))
  );
  const invalidPerson = involvedPeople.find(
    (p) => !BEM_DIVISIONS.includes(p.division)
  );
  if (invalidPerson) {
    return {
      error: `Biro/Kementerian "${invalidPerson.division}" untuk "${invalidPerson.name}" tidak valid. Pilih dari daftar resmi.`,
    };
  }

  const documentationPhotos = sanitizeDocumentationPhotos(
    parseJsonArray(formData.get("documentation_photos_json"))
  );

  const thumbnailFile = formData.get("thumbnail");
  if (thumbnailFile && typeof thumbnailFile !== "string" && thumbnailFile.size > 0) {
    if (thumbnailFile.size > MAX_FILE_BYTES) {
      return { error: "Ukuran gambar header/thumbnail maksimal 5 MB." };
    }
    try {
      const buf = Buffer.from(await thumbnailFile.arrayBuffer());
      const meta = await sharp(buf).rotate().metadata();
      const w = meta.width || 0;
      const h = meta.height || 0;
      if (w <= h) {
        return {
          error: `Gambar header/thumbnail wajib landscape (lebar > tinggi). Ukuran terdeteksi: ${w}×${h} px.`,
        };
      }
      if (w < MIN_WIDTH || h < MIN_HEIGHT) {
        return {
          error: `Resolusi gambar terlalu kecil (${w}×${h} px). Minimal ${MIN_WIDTH}×${MIN_HEIGHT} px.`,
        };
      }
      if (w > MAX_WIDTH || h > MAX_HEIGHT) {
        return {
          error: `Resolusi gambar terlalu besar (${w}×${h} px). Maksimal ${MAX_WIDTH}×${MAX_HEIGHT} px.`,
        };
      }
    } catch {
      return { error: "File gambar header/thumbnail tidak valid atau rusak." };
    }
  }

  const slug =
    String(formData.get("slug") || "").trim() ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const wantPublished = isEditor ? false : formData.get("published") === "on";

  const payload = {
    title,
    slug,
    author,
    division,
    divisions,
    ministry: null,
    involved_people: involvedPeople,
    documentation_photos: documentationPhotos,
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    published: wantPublished,
    updated_at: new Date().toISOString(),
  };

  let oldThumbnailId = null;
  let existingPublishedAt = null;
  if (id) {
    const { data: existingRow } = await supabase
      .from("articles")
      .select("thumbnail_id, published_at")
      .eq("id", Number(id))
      .maybeSingle();
    oldThumbnailId = existingRow?.thumbnail_id || null;
    existingPublishedAt = existingRow?.published_at || null;
  }

  if (wantPublished && !existingPublishedAt) {
    payload.published_at = new Date().toISOString();
  } else if (!wantPublished) {
    payload.published_at = null;
  }

  if (!id) {
    payload.created_by = user.id;
  }

  let uploaded;
  try {
    uploaded = await uploadToImageKit(thumbnailFile, "/bem-km-sv/articles/");
  } catch (err) {
    return { error: err?.message || "Gagal mengunggah gambar thumbnail." };
  }
  if (uploaded) {
    payload.thumbnail_url = uploaded.url;
    payload.thumbnail_id = uploaded.fileId;
  }

  const query = id
    ? supabase.from("articles").update(payload).eq("id", Number(id))
    : supabase.from("articles").insert(payload);

  const { error } = await query;
  if (error) {
    if (uploaded?.fileId) await deleteFromImageKit(uploaded.fileId);
    return { error: error.message };
  }

  if (uploaded?.fileId && oldThumbnailId && oldThumbnailId !== uploaded.fileId) {
    await deleteFromImageKit(oldThumbnailId);
  }
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/vokasipedia");
  revalidatePath(`/vokasipedia/${slug}`);
  revalidatePath("/");
  return { ok: true };
}

export async function togglePublishArticle(id, nextPublished) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) {
    return { error: "Hanya admin yang dapat menyetujui dan menerbitkan artikel." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("articles")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();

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
  if (existing?.slug) {
    revalidatePath(`/vokasipedia/${existing.slug}`);
  }
  revalidatePath("/");
  return { ok: true };
}

export async function deleteArticle(id) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("articles")
    .select("id, created_by, thumbnail_id")
    .eq("id", id)
    .maybeSingle();

  if (auth.profile.role === "editor") {
    if (!existing || existing.created_by !== auth.user.id) {
      return { error: "Anda hanya dapat menghapus artikel yang Anda buat sendiri." };
    }
  }

  // Soft delete sesuai IA 5.2 + hapus file ImageKit agar tidak menumpuk
  const { error } = await supabase
    .from("articles")
    .update({ deleted_at: new Date().toISOString(), thumbnail_id: null })
    .eq("id", id);
  if (error) return { error: error.message };

  if (existing?.thumbnail_id) {
    await deleteFromImageKit(existing.thumbnail_id);
  }
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/vokasipedia");
  revalidatePath("/");
  return { ok: true };
}
