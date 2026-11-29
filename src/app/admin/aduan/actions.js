"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";
import { validateHttpUrl } from "@/lib/security";

function slugifyType(raw) {
  const base = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
  return base || `form-${Date.now().toString(36)}`;
}

function revalidateAduanPaths() {
  revalidatePath("/admin/aduan");
  revalidatePath("/aduan-vokasi");
  revalidatePath("/admin");
}

export async function saveAduanLink(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const title = String(formData.get("title") || "").trim();
  if (!title) {
    return { error: "Judul layanan wajib diisi." };
  }

  const urlCheck = validateHttpUrl(formData.get("form_url"), {
    required: true,
    label: "Tautan formulir",
  });
  if (urlCheck.error) return { error: urlCheck.error };

  const supabase = await createClient();
  const idRaw = formData.get("id");
  const id = idRaw ? Number(idRaw) : null;
  const description = String(formData.get("description") || "").trim();
  const note = String(formData.get("note") || "").trim();
  const buttonLabel = String(formData.get("button_label") || "").trim() || "Buka Formulir";
  const active = formData.get("active") === "on";

  const payload = {
    title,
    description,
    note,
    button_label: buttonLabel,
    form_url: urlCheck.value,
    active,
    updated_at: new Date().toISOString(),
  };

  if (id) {
    const { error } = await supabase.from("aduan_links").update(payload).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const rawType = String(formData.get("type") || "").trim();
    let type = rawType ? slugifyType(rawType) : slugifyType(title);

    const { data: existingRows } = await supabase
      .from("aduan_links")
      .select("type, sort_order");

    const usedTypes = new Set((existingRows || []).map((r) => r.type));
    if (!rawType && usedTypes.has(type)) {
      type = `${type}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const maxOrder = (existingRows || []).reduce(
      (max, r) => Math.max(max, Number(r.sort_order) || 0),
      0
    );
    const sortOrderRaw = formData.get("sort_order");
    const sortOrder = sortOrderRaw ? Number(sortOrderRaw) : maxOrder + 1;

    const { error } = await supabase.from("aduan_links").upsert(
      {
        ...payload,
        type,
        sort_order: sortOrder,
      },
      { onConflict: "type" }
    );
    if (error) return { error: error.message };
  }

  revalidateAduanPaths();
  return { ok: true };
}

export async function reorderAduanLinks(orderedIds) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { error: "Urutan formulir tidak valid." };
  }

  const supabase = await createClient();
  const now = new Date().toISOString();

  const results = await Promise.all(
    orderedIds.map((id, idx) =>
      supabase
        .from("aduan_links")
        .update({ sort_order: idx + 1, updated_at: now })
        .eq("id", Number(id))
    )
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) return { error: failed.error.message };

  revalidateAduanPaths();
  return { ok: true };
}

export async function toggleAduanActive(id, nextActive) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from("aduan_links")
    .update({ active: Boolean(nextActive), updated_at: new Date().toISOString() })
    .eq("id", Number(id));

  if (error) return { error: error.message };

  revalidateAduanPaths();
  return { ok: true };
}

export async function deleteAduanLink(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase.from("aduan_links").delete().eq("id", Number(id));
  if (error) return { error: error.message };

  revalidateAduanPaths();
  return { ok: true };
}
