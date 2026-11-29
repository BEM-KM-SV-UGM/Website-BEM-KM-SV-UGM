"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";
import { normalizeWhatsappUrl } from "@/lib/site-settings";
import { deleteManyFromImageKit, uploadToImageKit } from "@/lib/uploadImage";

function ensureHttpsUrl(raw) {
  const val = String(raw || "").trim();
  if (!val) return "";
  if (/^https?:\/\//i.test(val)) return val.replace(/^http:\/\//i, "https://");
  return `https://${val}`;
}

export async function saveSiteSettings(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const contactName = String(formData.get("contact_name") || "").trim();
  const contactDivision = String(formData.get("contact_division") || "").trim();
  const whatsappRaw = String(formData.get("whatsapp_url") || "").trim();
  const whatsappUrl = normalizeWhatsappUrl(whatsappRaw);

  const medpartName = String(formData.get("medpart_name") || "").trim();
  const medpartDivision = String(formData.get("medpart_division") || "").trim();
  const medpartWhatsappRaw = String(formData.get("medpart_whatsapp_url") || "").trim();
  const medpartWhatsappUrl = normalizeWhatsappUrl(medpartWhatsappRaw);

  const email = String(formData.get("email") || "").trim();
  const instagramUrl = ensureHttpsUrl(formData.get("instagram_url"));
  const youtubeUrl = ensureHttpsUrl(formData.get("youtube_url"));
  const tiktokUrl = ensureHttpsUrl(formData.get("tiktok_url"));

  if (!contactName || !contactDivision || !whatsappUrl) {
    return { error: "Nama, biro/kementerian, dan WhatsApp Narahubung Aduan wajib diisi." };
  }

  if (!medpartName || !medpartDivision || !medpartWhatsappUrl) {
    return { error: "Nama, biro/kementerian, dan WhatsApp Narahubung Medpart wajib diisi." };
  }

  if (!email) {
    return { error: "Email resmi wajib diisi." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_settings")
    .select("contact_avatar_id, medpart_avatar_id")
    .eq("id", 1)
    .maybeSingle();

  let uploadedAduanAvatar = null;
  let uploadedMedpartAvatar = null;
  try {
    uploadedAduanAvatar = await uploadToImageKit(
      formData.get("contact_avatar"),
      "/bem-km-sv/contacts/"
    );
    uploadedMedpartAvatar = await uploadToImageKit(
      formData.get("medpart_avatar"),
      "/bem-km-sv/contacts/"
    );
  } catch (err) {
    await deleteManyFromImageKit([
      uploadedAduanAvatar?.fileId,
      uploadedMedpartAvatar?.fileId,
    ]);
    return { error: err?.message || "Gagal mengunggah foto profil narahubung." };
  }

  const payload = {
    id: 1,
    contact_name: contactName,
    contact_division: contactDivision,
    whatsapp_url: whatsappUrl,
    medpart_name: medpartName,
    medpart_division: medpartDivision,
    medpart_whatsapp_url: medpartWhatsappUrl,
    email,
    instagram_url: instagramUrl || null,
    youtube_url: youtubeUrl || null,
    tiktok_url: tiktokUrl || null,
    updated_at: new Date().toISOString(),
  };

  if (uploadedAduanAvatar) {
    payload.contact_avatar_url = uploadedAduanAvatar.url;
    payload.contact_avatar_id = uploadedAduanAvatar.fileId;
  }
  if (uploadedMedpartAvatar) {
    payload.medpart_avatar_url = uploadedMedpartAvatar.url;
    payload.medpart_avatar_id = uploadedMedpartAvatar.fileId;
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    await deleteManyFromImageKit([
      uploadedAduanAvatar?.fileId,
      uploadedMedpartAvatar?.fileId,
    ]);
    if (error.message.includes("medpart_") || error.message.includes("avatar") || error.message.includes("schema cache")) {
      return {
        error:
          "Kolom medpart_* / avatar belum ada di tabel site_settings. Jalankan SQL di supabase/add_medpart_contact.sql pada Supabase SQL Editor terlebih dahulu.",
      };
    }
    return { error: error.message };
  }

  const obsoleteIds = [];
  if (
    uploadedAduanAvatar?.fileId &&
    existing?.contact_avatar_id &&
    existing.contact_avatar_id !== uploadedAduanAvatar.fileId
  ) {
    obsoleteIds.push(existing.contact_avatar_id);
  }
  if (
    uploadedMedpartAvatar?.fileId &&
    existing?.medpart_avatar_id &&
    existing.medpart_avatar_id !== uploadedMedpartAvatar.fileId
  ) {
    obsoleteIds.push(existing.medpart_avatar_id);
  }
  if (obsoleteIds.length > 0) {
    await deleteManyFromImageKit(obsoleteIds);
  }

  revalidateTag("site-settings");
  revalidatePath("/", "layout");
  revalidatePath("/admin/kontak");
  return { ok: true };
}
