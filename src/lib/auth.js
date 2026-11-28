import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { formatTitleCaseName } from "@/lib/utils/format";

export { formatTitleCaseName };

export const SUPERADMIN_EMAIL = "bemkm.sv@ugm.ac.id";
export const SUPERADMIN_PASSWORD = "BEMKMSVUGM#SUPERADMIN!!UGM";
export const DEFAULT_USER_PASSWORD = "password123";

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

/**
 * Ambil user & profile admin saat ini (server-only).
 * Returns null jika belum login atau tidak terdaftar di profiles (kecuali superadmin email).
 */
export async function getCurrentAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const adminSb = createAdminClient();
  const email = (user.email || "").toLowerCase();
  const isSuperEmail = email === SUPERADMIN_EMAIL;

  const { data: profile } = await adminSb
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (isSuperEmail) {
    if (!profile) {
      const baseInsert = {
        id: user.id,
        username: "SUPERADMIN",
        role: "super_admin",
      };
      const withEmail = await adminSb
        .from("profiles")
        .insert({ ...baseInsert, email: SUPERADMIN_EMAIL })
        .select("*")
        .maybeSingle();

      if (withEmail.data) {
        return {
          user,
          profile: {
            ...withEmail.data,
            email: SUPERADMIN_EMAIL,
            role: "super_admin",
            division: null,
          },
        };
      }

      const fallback = await adminSb
        .from("profiles")
        .insert(baseInsert)
        .select("*")
        .maybeSingle();

      return {
        user,
        profile: fallback.data
          ? { ...fallback.data, email: SUPERADMIN_EMAIL, role: "super_admin", division: null }
          : { id: user.id, username: "SUPERADMIN", role: "super_admin", email: SUPERADMIN_EMAIL, division: null },
      };
    }

    return {
      user,
      profile: {
        ...profile,
        email: SUPERADMIN_EMAIL,
        role: "super_admin",
        username: profile.username || "Superadmin",
        division: null,
      },
    };
  }

  // Email selain SUPERADMIN_EMAIL wajib terdaftar di profiles dan tidak boleh menjadi super_admin
  if (!profile) return null;

  const effectiveRole = profile.role === "super_admin" ? "admin" : profile.role;

  return {
    user,
    profile: {
      ...profile,
      email: profile.email || email,
      role: effectiveRole,
      username: profile.username || "",
      division: profile.division || null,
    },
  };
}

/**
 * Guard untuk Server Component / Page admin.
 */
export async function requireAdmin(allowedRoles = ["super_admin", "admin", "editor"]) {
  const auth = await getCurrentAdmin();
  if (!auth) {
    redirect("/admin/login");
  }
  if (!allowedRoles.includes(auth.profile.role)) {
    redirect("/admin");
  }
  return auth;
}

/**
 * Guard untuk Server Actions admin.
 */
export async function requireActionRole(allowedRoles = ["super_admin", "admin", "editor"]) {
  const auth = await getCurrentAdmin();
  if (!auth) {
    return { error: "Sesi berakhir atau akun tidak memiliki akses admin." };
  }
  if (!allowedRoles.includes(auth.profile.role)) {
    return { error: "Anda tidak memiliki izin untuk melakukan aksi ini." };
  }
  return auth;
}
