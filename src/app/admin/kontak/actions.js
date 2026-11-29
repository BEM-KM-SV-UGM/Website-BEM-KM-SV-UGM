"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";
import { normalizeWhatsappUrl } from "@/lib/site-settings";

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
  const email = String(formData.get("email") || "").trim();
  const instagramUrl = ensureHttpsUrl(formData.get("instagram_url"));
  const youtubeUrl = ensureHttpsUrl(formData.get("youtube_url"));
  const tiktokUrl = ensureHttpsUrl(formData.get("tiktok_url"));

  if (!contactName || !contactDivision || !whatsappUrl) {
    return { error: "Nama narahubung, biro/kementerian, dan nomor/link WhatsApp wajib diisi." };
  }

  if (!email) {
    return { error: "Email resmi wajib diisi." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(
    {
      id: 1,
      contact_name: contactName,
      contact_division: contactDivision,
      whatsapp_url: whatsappUrl,
      email,
      instagram_url: instagramUrl || null,
      youtube_url: youtubeUrl || null,
      tiktok_url: tiktokUrl || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  revalidatePath("/admin/kontak");
  return { ok: true };
}
