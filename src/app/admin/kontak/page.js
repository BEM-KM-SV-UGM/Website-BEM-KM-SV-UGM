import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings";
import KontakManager from "./KontakManager";

export const metadata = { title: "Kontak & Media Sosial | Admin" };

export default async function AdminKontakPage() {
  await requireAdmin(["super_admin", "admin"]);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  const initialSettings = {
    contact_name: data?.contact_name || DEFAULT_SITE_SETTINGS.contactName,
    contact_division: data?.contact_division || DEFAULT_SITE_SETTINGS.contactDivision,
    whatsapp_url: data?.whatsapp_url || DEFAULT_SITE_SETTINGS.whatsappUrl,
    contact_avatar_url: data?.contact_avatar_url || "",
    medpart_name: data?.medpart_name || DEFAULT_SITE_SETTINGS.medpartName,
    medpart_division: data?.medpart_division || DEFAULT_SITE_SETTINGS.medpartDivision,
    medpart_whatsapp_url:
      data?.medpart_whatsapp_url || DEFAULT_SITE_SETTINGS.medpartWhatsappUrl,
    medpart_avatar_url: data?.medpart_avatar_url || "",
    email: data?.email || DEFAULT_SITE_SETTINGS.email,
    instagram_url: data?.instagram_url || DEFAULT_SITE_SETTINGS.socials.instagram,
    youtube_url: data?.youtube_url || DEFAULT_SITE_SETTINGS.socials.youtube,
    tiktok_url: data?.tiktok_url || DEFAULT_SITE_SETTINGS.socials.tiktok,
  };

  return <KontakManager initialSettings={initialSettings} loadError={error?.message} />;
}
