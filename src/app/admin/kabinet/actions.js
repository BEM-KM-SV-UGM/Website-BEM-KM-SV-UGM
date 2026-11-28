"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadToImageKit } from "@/lib/uploadImage";
import { requireActionRole } from "@/lib/auth";

async function saveReport(supabase, cabinetId, type, file, urlInput) {
  const uploaded = await uploadToImageKit(file, "/bem-km-sv/reports/");
  const fileUrl = uploaded?.url || (typeof urlInput === "string" ? urlInput.trim() : "");
  if (!fileUrl) return;

  const { data: existing } = await supabase
    .from("cabinet_reports")
    .select("id")
    .eq("cabinet_id", cabinetId)
    .eq("type", type)
    .maybeSingle();

  const reportPayload = {
    cabinet_id: cabinetId,
    type,
    file_url: fileUrl,
    ...(uploaded?.fileId ? { file_id: uploaded.fileId } : {}),
  };

  if (existing) {
    await supabase.from("cabinet_reports").update(reportPayload).eq("id", existing.id);
  } else {
    await supabase.from("cabinet_reports").insert(reportPayload);
  }
}

export async function saveCabinet(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const id = formData.get("id");
  const name = String(formData.get("name") || "").trim();
  const year = Number(formData.get("year") || 0);
  const videoUrl = String(formData.get("video_url") || "").trim();
  const vision = String(formData.get("vision") || "").trim();
  const missionRaw = String(formData.get("mission") || "");
  const missions = missionRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const direction = String(formData.get("direction") || "").trim();
  const active = formData.get("active") === "on";
  const published = formData.get("published") === "on";

  if (!name || !year || !videoUrl || !vision || missions.length === 0 || !direction) {
    return { error: "Semua field kabinet wajib diisi (kecuali laporan tengah tahun & akhir tahun)." };
  }

  const logoFile = formData.get("logo");
  const uploadedLogo = await uploadToImageKit(logoFile, "/bem-km-sv/cabinets/");
  const heroFile = formData.get("hero_image");
  const uploadedHero = await uploadToImageKit(heroFile, "/bem-km-sv/cabinets/");

  if (!id && !uploadedLogo) {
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
    if (error) return { error: error.message };
  } else {
    const { data: inserted, error } = await supabase
      .from("cabinets")
      .insert(payload)
      .select("id")
      .single();
    if (error) return { error: error.message };
    cabinetId = inserted.id;
  }

  // Optional reports (ETT / mid_year & Akhir Tahun / end_year)
  await saveReport(
    supabase,
    cabinetId,
    "mid_year",
    formData.get("mid_year_file"),
    formData.get("mid_year_url")
  );
  await saveReport(
    supabase,
    cabinetId,
    "end_year",
    formData.get("end_year_file"),
    formData.get("end_year_url")
  );

  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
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
  const { error } = await supabase
    .from("cabinets")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/kabinet");
  revalidatePath("/kesekretariatan");
  return { ok: true };
}
