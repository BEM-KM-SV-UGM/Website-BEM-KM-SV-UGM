import { requireAdmin } from "@/lib/auth";
import ProfilManager from "./ProfilManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Profil Saya | Admin" };

export default async function AdminProfilPage() {
  const { profile } = await requireAdmin(["super_admin", "admin", "editor"]);

  return (
    <ProfilManager
      profile={profile}
      isSuperAdmin={profile.role === "super_admin"}
    />
  );
}
