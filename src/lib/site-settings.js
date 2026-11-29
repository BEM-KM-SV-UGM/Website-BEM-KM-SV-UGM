import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";

export const DEFAULT_SITE_SETTINGS = {
  contactName: "Bitha",
  contactDivision: "Biro Kewirausahaan dan Kemitraan",
  whatsappUrl: siteConfig.whatsappUrl,
  medpartName: "Narahubung Medpart",
  medpartDivision: "Biro Media dan Informasi",
  medpartWhatsappUrl: siteConfig.whatsappUrl,
  contacts: {
    aduan: {
      key: "aduan",
      label: "Narahubung Aduan",
      badge: "Aduan & Aspirasi",
      name: "Bitha",
      division: "Biro Kewirausahaan dan Kemitraan",
      whatsappUrl: siteConfig.whatsappUrl,
    },
    medpart: {
      key: "medpart",
      label: "Narahubung Medpart",
      badge: "Media Partner",
      name: "Narahubung Medpart",
      division: "Biro Media dan Informasi",
      whatsappUrl: siteConfig.whatsappUrl,
    },
  },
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

async function fetchSiteSettingsFromDb() {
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

    const aduanName = data.contact_name?.trim() || DEFAULT_SITE_SETTINGS.contactName;
    const aduanDivision =
      data.contact_division?.trim() || DEFAULT_SITE_SETTINGS.contactDivision;
    const aduanWhatsapp =
      normalizeWhatsappUrl(data.whatsapp_url) || DEFAULT_SITE_SETTINGS.whatsappUrl;

    const medpartName = data.medpart_name?.trim() || DEFAULT_SITE_SETTINGS.medpartName;
    const medpartDivision =
      data.medpart_division?.trim() || DEFAULT_SITE_SETTINGS.medpartDivision;
    const medpartWhatsapp =
      normalizeWhatsappUrl(data.medpart_whatsapp_url) || aduanWhatsapp;

    const aduanAvatar = data.contact_avatar_url?.trim() || null;
    const medpartAvatar = data.medpart_avatar_url?.trim() || null;

    return {
      contactName: aduanName,
      contactDivision: aduanDivision,
      whatsappUrl: aduanWhatsapp,
      medpartName,
      medpartDivision,
      medpartWhatsappUrl: medpartWhatsapp,
      contacts: {
        aduan: {
          key: "aduan",
          label: "Narahubung Aduan",
          badge: "Aduan & Aspirasi",
          name: aduanName,
          division: aduanDivision,
          whatsappUrl: aduanWhatsapp,
          avatarUrl: aduanAvatar,
        },
        medpart: {
          key: "medpart",
          label: "Narahubung Medpart",
          badge: "Media Partner",
          name: medpartName,
          division: medpartDivision,
          whatsappUrl: medpartWhatsapp,
          avatarUrl: medpartAvatar,
        },
      },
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

export const getSiteSettings = unstable_cache(
  fetchSiteSettingsFromDb,
  ["site-settings"],
  { revalidate: 300, tags: ["site-settings"] }
);
