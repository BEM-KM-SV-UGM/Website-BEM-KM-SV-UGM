"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActionRole } from "@/lib/auth";

export async function createFaq(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase.from("faqs").insert({
    question: formData.get("question"),
    answer: formData.get("answer"),
    order_num: Number(formData.get("order_num") || 0),
    published: formData.get("published") === "on",
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/faq");
  revalidatePath("/");
  revalidatePath("/faq");
  return { ok: true };
}

export async function updateFaq(formData) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const id = Number(formData.get("id"));
  const { error } = await supabase
    .from("faqs")
    .update({
      question: formData.get("question"),
      answer: formData.get("answer"),
      order_num: Number(formData.get("order_num") || 0),
      published: formData.get("published") === "on",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/faq");
  revalidatePath("/");
  revalidatePath("/faq");
  return { ok: true };
}

export async function togglePublishFaq(id, nextPublished) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from("faqs")
    .update({ published: nextPublished, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/faq");
  revalidatePath("/");
  revalidatePath("/faq");
  return { ok: true };
}

export async function deleteFaq(id) {
  const auth = await requireActionRole(["super_admin", "admin"]);
  if (auth.error) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/faq");
  revalidatePath("/");
  revalidatePath("/faq");
  return { ok: true };
}
