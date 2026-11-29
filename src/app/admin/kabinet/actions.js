"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  deleteFromImageKit,
  deleteManyFromImageKit,
  uploadToImageKit,
} from "@/lib/uploadImage";
import { requireActionRole } from "@/lib/auth";
import { validateHttpUrl } from "@/lib/security";

async function saveReport(supabase, cabinetId, type, file, urlInput) {
  let uploaded = null;
  if (file && typeof file !== "string" && file.size > 0) {
    uploaded = await uploadToImageKit(file, "/bem-km-sv/reports/");
  }

  let fileUrl = uploaded?.url || "";
  if (!fileUrl && typeof urlInput === "string" && urlInput.trim()) {
    const checked = validateHttpUrl(urlInput, { required: false, label: "URL laporan" });
    if (checked.error) throw new Error(checked.error);
    fileUrl = checked.value;
  }
  if (!fileUrl) return;

  const { data: existing } = await supabase
    .from("cabinet_reports")
    .select("id, file_id")
    .eq("cabinet_id", cabinetId)
    .eq("type", type)
    .maybeSingle();

  const reportPayload = {
    cabinet_id: cabinetId,
    type,
    file_url: fileUrl,
    file_id: uploaded?.fileId || null,
  };

  const { error } = existing
    ? await supabase.from("cabinet_reports").update(reportPayload).eq("id", existing.id)
    : await supabase.from("cabinet_reports").insert(reportPayload);

  if (error) {
    if (uploaded?.fileId) await deleteFromImageKit(uploaded.fileId);
    throw new Error(error.message);
  }

  if (existing?.file_id && existing.file_id !== uploaded?.fileId) {
    await deleteFromImageKit(existing.file_id);
  }
}

export async function saveCabinet(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const id = formData.get("id");
  const name = String(formData.get("name") || "").trim();
  const year = Number(formData.get("year") || 0);
  const videoUrlRaw = String(formData.get("video_url") || "").trim();
  const vision = String(formData.get("vision") || "").trim();
  const missionRaw = String(formData.get("mission") || "");
  const missions = missionRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const direction = String(formData.get("direction") || "").trim();
  const active = formData.get("active") === "on";
  const published = formData.get("published") === "on";

  if (!name || !year || !videoUrlRaw || !vision || missions.length === 0 || !direction) {
    return { error: "Semua field kabinet wajib diisi (kecuali laporan tengah tahun & akhir tahun)." };
  }

  const videoCheck = validateHttpUrl(videoUrlRaw, { required: true, label: "URL video profil" });
  if (videoCheck.error) return { error: videoCheck.error };
  const videoUrl = videoCheck.value;

  const midUrlCheck = validateHttpUrl(formData.get("mid_year_url"), {
    required: false,
    label: "URL laporan tengah tahun",
  });
  if (midUrlCheck.error) return { error: midUrlCheck.error };

  const endUrlCheck = validateHttpUrl(formData.get("end_year_url"), {
    required: false,
    label: "URL laporan akhir tahun",
  });
  if (endUrlCheck.error) return { error: endUrlCheck.error };

  let oldLogoId = null;
  let oldHeroId = null;
  if (id) {
    const { data: existingCab } = await supabase
      .from("cabinets")
      .select("logo_id, hero_image_id")
      .eq("id", Number(id))
      .maybeSingle();
    oldLogoId = existingCab?.logo_id || null;
    oldHeroId = existingCab?.hero_image_id || null;
  }

  const logoFile = formData.get("logo");
  const heroFile = formData.get("hero_image");
  let uploadedLogo = null;
  let uploadedHero = null;
  try {
    uploadedLogo = await uploadToImageKit(logoFile, "/bem-km-sv/cabinets/", {
      maxWidth: 512,
      maxHeight: 512,
      quality: 82,
    });
    uploadedHero = await uploadToImageKit(heroFile, "/bem-km-sv/cabinets/");
  } catch (err) {
    if (uploadedLogo?.fileId) await deleteFromImageKit(uploadedLogo.fileId);
    if (uploadedHero?.fileId) await deleteFromImageKit(uploadedHero.fileId);
    return { error: err?.message || "Gagal mengunggah aset gambar kabinet." };
  }

  if (!id && !uploadedLogo) {
    if (uploadedHero?.fileId) await deleteFromImageKit(uploadedHero.fileId);
    return { error: "Logo kabinet wajib diunggah untuk kabinet baru." };
  }

  const slug =
    String(formData.get("slug") || "").trim() ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  if (active) {
    let deactivate = supabase.from("cabinets").update({ active: false }).eq("active", true);
    if (id) deactivate = deactivate.neq("id", Number(id));
    await deactivate;
  }

  const payload = {
    name,
    slug,
    year,
    video_url: videoUrl,
    vision,
    mission: missions,
    direction,
    active,
    published,
    updated_at: new Date().toISOString(),
  };

  if (uploadedLogo) {
    payload.logo_url = uploadedLogo.url;
    payload.logo_id = uploadedLogo.fileId;
  }
  if (uploadedHero) {
    payload.hero_image_url = uploadedHero.url;
    payload.hero_image_id = uploadedHero.fileId;
  }

  let cabinetId = id ? Number(id) : null;
  if (cabinetId) {
    const { error } = await supabase.from("cabinets").update(payload).eq("id", cabinetId);
    if (error) {
      await deleteManyFromImageKit([uploadedLogo?.fileId, uploadedHero?.fileId]);
      return { error: error.message };
    }
  } else {
    const { data: inserted, error } = await supabase
      .from("cabinets")
      .insert(payload)
      .select("id")
      .single();
    if (error) {
      await deleteManyFromImageKit([uploadedLogo?.fileId, uploadedHero?.fileId]);
      return { error: error.message };
    }
    cabinetId = inserted.id;
  }

  // Hapus aset lama di ImageKit jika diganti dengan upload baru
  const obsoleteIds = [];
  if (uploadedLogo?.fileId && oldLogoId && oldLogoId !== uploadedLogo.fileId) {
    obsoleteIds.push(oldLogoId);
  }
  if (uploadedHero?.fileId && oldHeroId && oldHeroId !== uploadedHero.fileId) {
    obsoleteIds.push(oldHeroId);
  }
  if (obsoleteIds.length > 0) {
    await deleteManyFromImageKit(obsoleteIds);
  }

  // Optional reports (ETT / mid_year & Akhir Tahun / end_year)
  try {
    await saveReport(
      supabase,
      cabinetId,
      "mid_year",
      formData.get("mid_year_file"),
      midUrlCheck.value
    );
    await saveReport(
      supabase,
      cabinetId,
      "end_year",
      formData.get("end_year_file"),
      endUrlCheck.value
    );
  } catch (err) {
    return { error: err?.message || "Kabinet tersimpan, tetapi unggahan laporan gagal." };
  }

  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
  return { ok: true };
}

export async function setActiveCabinet(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const targetId = Number(id);
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { error: resetError } = await supabase
    .from("cabinets")
    .update({ active: false, updated_at: now })
    .neq("id", targetId)
    .is("deleted_at", null);
  if (resetError) return { error: resetError.message };

  const { error } = await supabase
    .from("cabinets")
    .update({ active: true, published: true, updated_at: now })
    .eq("id", targetId);
  if (error) return { error: error.message };

  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
  revalidatePath("/admin");
  return { ok: true };
}

export async function togglePublishCabinet(id, nextPublished) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from("cabinets")
    .update({ published: nextPublished, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
  return { ok: true };
}

export async function deleteCabinet(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("cabinets")
    .select("logo_id, hero_image_id, cabinet_reports(file_id)")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("cabinets")
    .update({ deleted_at: new Date().toISOString(), logo_id: null, hero_image_id: null })
    .eq("id", id);
  if (error) return { error: error.message };

  const toDelete = [
    existing?.logo_id,
    existing?.hero_image_id,
    ...((existing?.cabinet_reports || []).map((r) => r.file_id)),
  ];
  await deleteManyFromImageKit(toDelete);

  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
  return { ok: true };
}
