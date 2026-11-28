"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { formatTitleCaseName, requireActionRole, SUPERADMIN_EMAIL } from "@/lib/auth";

export async function updateUsername(formData) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  const raw = String(formData.get("username") || "").trim();
  if (!raw) {
    return { error: "Username tidak boleh kosong." };
  }
  if (raw.includes("@")) {
    return { error: "Username tidak boleh mengandung karakter @." };
  }
  if (!/^[A-Za-z0-9 .-]{3,50}$/.test(raw)) {
    return { error: "Username minimal 3 karakter (huruf, angka, spasi, titik, atau strip)." };
  }

  // Wajib huruf pertama setiap kata kapital (mis. Ahmad Rizwan Hamka)
  const formatted = formatTitleCaseName(raw);

  const adminSb = createAdminClient();
  const escaped = formatted.replace(/[%_\\]/g, "\\$&");
  const { data: conflict } = await adminSb
    .from("profiles")
    .select("id")
    .ilike("username", escaped)
    .neq("id", auth.user.id)
    .maybeSingle();

  if (conflict) {
    return { error: "Username sudah dipakai pengguna lain. Silakan pilih yang lain." };
  }

  const { error } = await adminSb
    .from("profiles")
    .update({ username: formatted })
    .eq("id", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/admin/profil");
  revalidatePath("/admin/vokasipedia");
  revalidatePath("/admin/pengguna");
  revalidatePath("/admin", "layout");
  return { ok: true, username: formatted, message: `Username berhasil diperbarui menjadi "${formatted}".` };
}

export async function updatePassword(formData) {
  const auth = await requireActionRole(["super_admin", "admin", "editor"]);
  if (auth.error) return { error: auth.error };

  if (
    auth.profile.role === "super_admin" ||
    (auth.user.email || "").toLowerCase() === SUPERADMIN_EMAIL
  ) {
    return { error: "Password Superadmin menggunakan kredensial tetap dan tidak dapat diubah." };
  }

  const newPassword = String(formData.get("new_password") || "");
  const confirmPassword = String(formData.get("confirm_password") || "");

  if (newPassword.length < 6) {
    return { error: "Password baru minimal 6 karakter." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi password baru tidak cocok." };
  }

  const adminSb = createAdminClient();
  const { error } = await adminSb.auth.admin.updateUserById(auth.user.id, {
    password: newPassword,
  });

  if (error) return { error: error.message };

  return { ok: true, message: "Password berhasil diperbarui." };
}
