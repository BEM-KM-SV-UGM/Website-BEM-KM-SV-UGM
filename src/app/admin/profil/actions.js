"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { formatTitleCaseName, MIN_PASSWORD_LENGTH, requireActionRole } from "@/lib/auth";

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

  const currentPassword = String(formData.get("current_password") || "");
  const newPassword = String(formData.get("new_password") || "");
  const confirmPassword = String(formData.get("confirm_password") || "");

  if (!currentPassword) {
    return { error: "Password saat ini wajib diisi untuk verifikasi." };
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return { error: `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.` };
  }
  if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return { error: "Password baru harus mengandung kombinasi huruf dan angka." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi password baru tidak cocok." };
  }
  if (newPassword === currentPassword) {
    return { error: "Password baru tidak boleh sama dengan password saat ini." };
  }

  // Verifikasi password lama sebelum mengganti password
  const supabase = await createClient();
  const { error: verifyErr } = await supabase.auth.signInWithPassword({
    email: auth.user.email,
    password: currentPassword,
  });
  if (verifyErr) {
    return { error: "Password saat ini tidak sesuai." };
  }

  const adminSb = createAdminClient();
  const { error } = await adminSb.auth.admin.updateUserById(auth.user.id, {
    password: newPassword,
  });

  if (error) return { error: "Gagal memperbarui password. Silakan coba lagi." };

  return { ok: true, message: "Password berhasil diperbarui." };
}
