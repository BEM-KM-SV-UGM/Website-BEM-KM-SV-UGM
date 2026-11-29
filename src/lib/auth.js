import crypto from "crypto";
import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { formatTitleCaseName } from "@/lib/utils/format";

export { formatTitleCaseName };

export const SUPERADMIN_EMAIL = (
  process.env.SUPERADMIN_EMAIL || "bemkm.sv@ugm.ac.id"
).toLowerCase();

export const MIN_PASSWORD_LENGTH = 10;

const PW_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PW_LOWER = "abcdefghijkmnopqrstuvwxyz";
const PW_DIGITS = "23456789";
const PW_SYMBOLS = "!@#$%&*?";
const PW_ALL = PW_UPPER + PW_LOWER + PW_DIGITS + PW_SYMBOLS;

/**
 * Generate password sementara acak yang kuat (cryptographically secure).
 */
export function generateTemporaryPassword(length = 14) {
  const pick = (charset) => charset[crypto.randomInt(charset.length)];
  const chars = [
    pick(PW_UPPER),
    pick(PW_LOWER),
    pick(PW_DIGITS),
    pick(PW_SYMBOLS),
  ];
  while (chars.length < length) {
    chars.push(pick(PW_ALL));
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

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
