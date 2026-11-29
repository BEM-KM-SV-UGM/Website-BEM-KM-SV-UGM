"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import {
  SUPERADMIN_EMAIL,
  formatTitleCaseName,
  generateTemporaryPassword,
  requireActionRole,
} from "@/lib/auth";

function assertSuperAdmin(auth) {
  if (auth.error) return auth.error;
  if (auth.profile.role !== "super_admin" || auth.user.email?.toLowerCase() !== SUPERADMIN_EMAIL) {
    return "Hanya Superadmin yang dapat mengelola pengguna dan role.";
  }
  return null;
}

function buildDefaultUsername(email) {
  const prefix = email.split("@")[0] || "Pengguna";
  const cleaned = prefix.replace(/[._-]+/g, " ").replace(/[^A-Za-z0-9 ]/g, "").trim();
  const formatted = formatTitleCaseName(cleaned);
  return formatted.length >= 3 ? formatted : `${formatted || "User"} Bem`.slice(0, 20);
}

async function ensureUniqueUsername(adminSb, base, excludeId = null) {
  let candidate = base;
  for (let i = 0; i < 10; i++) {
    const escaped = candidate.replace(/[%_\\]/g, "\\$&");
    let query = adminSb.from("profiles").select("id").ilike("username", escaped);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
    candidate = `${base} ${Math.floor(10 + Math.random() * 90)}`;
  }
  return `${base} ${Date.now().toString().slice(-3)}`;
}

export async function assignUser(formData) {
  const auth = await requireActionRole(["super_admin"]);
  const guardErr = assertSuperAdmin(auth);
  if (guardErr) return { error: guardErr };

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role") || "").trim();
  const rawDivision = String(formData.get("division") || "").trim();
  const rawUsername = String(formData.get("username") || "").trim();

  if (!email || !email.includes("@")) {
    return { error: "Email yang valid wajib diisi." };
  }
  if (email === SUPERADMIN_EMAIL) {
    return { error: "Akun Superadmin tidak dapat di-assign ulang." };
  }
  if (!["admin", "editor"].includes(role)) {
    return { error: "Role tidak valid. Pilih Admin atau Editor." };
  }
  if (role === "editor" && !BEM_DIVISIONS.includes(rawDivision)) {
    return { error: "Editor wajib dipilih Biro / Kementerian asalnya." };
  }
  if (rawUsername && (rawUsername.includes("@") || !/^[A-Za-z0-9 .-]{3,50}$/.test(rawUsername))) {
    return { error: "Username minimal 3 karakter (huruf, angka, spasi, titik, atau strip tanpa @)." };
  }

  const adminSb = createAdminClient();
  const division = role === "editor" ? rawDivision : null;

  // Cek apakah email sudah ada di Supabase Auth
  const { data: listed } = await adminSb.auth.admin.listUsers({ perPage: 1000 });
  const existingAuthUser = (listed?.users || []).find(
    (u) => (u.email || "").toLowerCase() === email
  );

  const tempPassword = generateTemporaryPassword();
  let userId;
  if (existingAuthUser) {
    const { data: existingProf } = await adminSb
      .from("profiles")
      .select("id")
      .eq("id", existingAuthUser.id)
      .maybeSingle();

    if (existingProf) {
      return { error: "Email tersebut sudah terdaftar sebagai pengguna admin." };
    }

    // Auth user sudah ada namun belum memiliki profile: sinkronkan password sementara acak
    const { error: updErr } = await adminSb.auth.admin.updateUserById(existingAuthUser.id, {
      password: tempPassword,
      email_confirm: true,
    });
    if (updErr) return { error: updErr.message };
    userId = existingAuthUser.id;
  } else {
    const { data: created, error: createErr } = await adminSb.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    });
    if (createErr) return { error: createErr.message };
    userId = created.user.id;
  }

  const baseUsername = rawUsername ? formatTitleCaseName(rawUsername) : buildDefaultUsername(email);
  const username = await ensureUniqueUsername(adminSb, baseUsername);

  const { error: profErr } = await adminSb.from("profiles").insert({
    id: userId,
    email,
    username,
    role,
    division,
  });

  if (profErr) {
    // Rollback auth user baru agar tidak meninggalkan akun yatim jika insert profile gagal
    if (!existingAuthUser) {
      await adminSb.auth.admin.deleteUser(userId);
    }
    if (
      profErr.message.includes("schema cache") ||
      profErr.message.includes("does not exist") ||
      profErr.message.includes("profiles_role_check")
    ) {
      return {
        error:
          "Struktur tabel database belum diperbarui (kolom email/division atau role editor belum ada). Jalankan SQL migrasi di Supabase Dashboard → SQL Editor terlebih dahulu.",
      };
    }
    return { error: profErr.message };
  }

  revalidatePath("/admin/pengguna");
  return {
    ok: true,
    tempPassword,
    message: `Berhasil menambahkan ${email} (${username}). Simpan & kirimkan password sementara berikut (hanya tampil sekali): ${tempPassword}`,
  };
}

export async function updateUserRole(formData) {
  const auth = await requireActionRole(["super_admin"]);
  const guardErr = assertSuperAdmin(auth);
  if (guardErr) return { error: guardErr };

  const id = String(formData.get("id") || "").trim();
  const role = String(formData.get("role") || "").trim();
  const rawDivision = String(formData.get("division") || "").trim();

  if (!id || !["admin", "editor"].includes(role)) {
    return { error: "Data pengguna atau role tidak valid." };
  }
  if (role === "editor" && !BEM_DIVISIONS.includes(rawDivision)) {
    return { error: "Editor wajib memiliki Biro / Kementerian." };
  }

  const adminSb = createAdminClient();
  const { data: target } = await adminSb
    .from("profiles")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle();

  if (!target) return { error: "Pengguna tidak ditemukan." };
  if (target.role === "super_admin" || (target.email || "").toLowerCase() === SUPERADMIN_EMAIL) {
    return { error: "Role Superadmin tidak dapat diubah." };
  }

  const { error } = await adminSb
    .from("profiles")
    .update({
      role,
      division: role === "editor" ? rawDivision : null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/pengguna");
  return { ok: true, message: "Role pengguna berhasil diperbarui." };
}

export async function resetUserPassword(id) {
  const auth = await requireActionRole(["super_admin"]);
  const guardErr = assertSuperAdmin(auth);
  if (guardErr) return { error: guardErr };

  const adminSb = createAdminClient();
  const { data: target } = await adminSb
    .from("profiles")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle();

  if (!target) return { error: "Pengguna tidak ditemukan." };
  if (target.role === "super_admin" || (target.email || "").toLowerCase() === SUPERADMIN_EMAIL) {
    return { error: "Password Superadmin tidak dapat direset." };
  }

  const tempPassword = generateTemporaryPassword();
  const { error } = await adminSb.auth.admin.updateUserById(id, {
    password: tempPassword,
  });
  if (error) return { error: error.message };

  return {
    ok: true,
    tempPassword,
    message: `Password berhasil direset. Password sementara (hanya tampil sekali): ${tempPassword}`,
  };
}

export async function deleteUser(id) {
  const auth = await requireActionRole(["super_admin"]);
  const guardErr = assertSuperAdmin(auth);
  if (guardErr) return { error: guardErr };

  const adminSb = createAdminClient();
  const { data: target } = await adminSb
    .from("profiles")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle();

  if (!target) return { error: "Pengguna tidak ditemukan." };
  if (target.role === "super_admin" || (target.email || "").toLowerCase() === SUPERADMIN_EMAIL) {
    return { error: "Akun Superadmin tidak dapat dihapus." };
  }

  const { error } = await adminSb.auth.admin.deleteUser(id);
  if (error) return { error: error.message };

  revalidatePath("/admin/pengguna");
  return { ok: true, message: "Pengguna berhasil dihapus." };
}
