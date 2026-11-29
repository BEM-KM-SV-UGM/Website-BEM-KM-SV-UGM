import { createClient } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";

export const DEFAULT_SITE_SETTINGS = {
  contactName: "Bitha",
  contactDivision: "Biro Kewirausahaan dan Kemitraan",
  whatsappUrl: siteConfig.whatsappUrl,
  email: siteConfig.email,
  socials: {
    instagram: siteConfig.socials.instagram,
    youtube: siteConfig.socials.youtube,
    tiktok: siteConfig.socials.tiktok,
  },
};

/**
 * Mengubah nomor WA (mis. 0812..., +62812..., 62812...) atau link wa.me menjadi URL https://wa.me/...
 */
export function normalizeWhatsappUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    return raw.replace(/^http:\/\//i, "https://");
  }
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

export async function getSiteSettings() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return DEFAULT_SITE_SETTINGS;

    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;

    return {
      contactName: data.contact_name?.trim() || DEFAULT_SITE_SETTINGS.contactName,
      contactDivision:
        data.contact_division?.trim() || DEFAULT_SITE_SETTINGS.contactDivision,
      whatsappUrl:
        normalizeWhatsappUrl(data.whatsapp_url) || DEFAULT_SITE_SETTINGS.whatsappUrl,
      email: data.email?.trim() || DEFAULT_SITE_SETTINGS.email,
      socials: {
        instagram:
          data.instagram_url?.trim() || DEFAULT_SITE_SETTINGS.socials.instagram,
        youtube: data.youtube_url?.trim() || DEFAULT_SITE_SETTINGS.socials.youtube,
        tiktok: data.tiktok_url?.trim() || DEFAULT_SITE_SETTINGS.socials.tiktok,
      },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
