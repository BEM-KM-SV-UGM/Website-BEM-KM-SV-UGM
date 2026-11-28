import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin, SUPERADMIN_EMAIL } from "@/lib/auth";
import PenggunaManager from "./PenggunaManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kelola Pengguna | Admin" };

export default async function AdminPenggunaPage() {
  const { profile } = await requireAdmin(["super_admin", "admin"]);
  const isSuperAdmin = profile.role === "super_admin";

  const adminSb = createAdminClient();
  const [{ data: profiles, error }, { data: authList }] = await Promise.all([
    adminSb.from("profiles").select("*").order("created_at", { ascending: true }),
    adminSb.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const emailById = new Map(
    (authList?.users || []).map((u) => [u.id, (u.email || "").toLowerCase()])
  );

  let users = (profiles || []).map((p) => {
    const email = (p.email || emailById.get(p.id) || "").toLowerCase();
    const effectiveRole =
      email === SUPERADMIN_EMAIL
        ? "super_admin"
        : p.role === "super_admin"
          ? "admin"
          : p.role;
    return {
      ...p,
      email,
      role: effectiveRole,
    };
  });

  // Admin biasa hanya dapat melihat daftar editor
  if (!isSuperAdmin) {
    users = users.filter((u) => u.role === "editor");
  }

  return (
    <PenggunaManager
      initialUsers={users}
      isSuperAdmin={isSuperAdmin}
      loadError={error?.message}
    />
  );
}
