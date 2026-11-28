"use server";

import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } from "@/lib/auth";

export async function login(formData) {
  const identifier = String(formData.get("identifier") || "").trim();
  const password = String(formData.get("password") || "");

  if (!identifier || !password) {
    redirect("/admin/login?error=1");
  }

  const adminSb = createAdminClient();
  let resolvedEmail = "";

  if (identifier.includes("@")) {
    resolvedEmail = identifier.toLowerCase();

    // Superadmin hanya bisa masuk dengan email & password khusus
    if (resolvedEmail === SUPERADMIN_EMAIL && password !== SUPERADMIN_PASSWORD) {
      redirect("/admin/login?error=1");
    }
  } else {
    // Login via username (case-insensitive; tidak berlaku untuk superadmin)
    const escaped = identifier.replace(/[%_\\]/g, "\\$&");
    const { data: profile } = await adminSb
      .from("profiles")
      .select("id, role, email, username")
      .ilike("username", escaped)
      .maybeSingle();

    if (
      !profile ||
      profile.role === "super_admin" ||
      (profile.username || "").toLowerCase() !== identifier.toLowerCase()
    ) {
      redirect("/admin/login?error=1");
    }

    if (profile.email) {
      resolvedEmail = profile.email.toLowerCase();
    } else {
      const { data: userRes } = await adminSb.auth.admin.getUserById(profile.id);
      resolvedEmail = (userRes?.user?.email || "").toLowerCase();
    }

    if (!resolvedEmail || resolvedEmail === SUPERADMIN_EMAIL) {
      redirect("/admin/login?error=1");
    }
  }

  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: resolvedEmail,
    password,
  });

  if (error || !authData?.user) {
    redirect("/admin/login?error=1");
  }

  // Pastikan selain superadmin sudah di-assign oleh superadmin pada tabel profiles
  if (resolvedEmail !== SUPERADMIN_EMAIL) {
    const { data: profile } = await adminSb
      .from("profiles")
      .select("id")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (!profile) {
      await supabase.auth.signOut();
      redirect("/admin/login?error=unassigned");
    }
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
