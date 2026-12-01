import fs from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import DokumentasiClient from "./DokumentasiClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dokumentasi Website | Admin BEM KM SV UGM",
};

async function loadAiContextMarkdown() {
  try {
    const filePath = path.join(process.cwd(), "AI_CONTEXT.md");
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "# AI_CONTEXT.md tidak ditemukan di root repository.\nPastikan file AI_CONTEXT.md tersedia pada root project.";
  }
}

export default async function AdminDokumentasiPage() {
  await requireAdmin(["super_admin", "admin"]);
  const aiContextMarkdown = await loadAiContextMarkdown();

  return (
    <DokumentasiClient
      aiContextMarkdown={aiContextMarkdown}
      initialNowMs={Date.now()}
    />
  );
}
