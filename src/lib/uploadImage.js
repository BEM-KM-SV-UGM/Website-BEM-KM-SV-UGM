import sharp from "sharp";
import { imagekit } from "./imagekit";

const ALLOWED_FOLDERS = {
  "/bem-km-sv/articles/": { maxWidth: 1600, maxHeight: 900, quality: 76, allowPdf: false },
  "/bem-km-sv/gallery/": { maxWidth: 1400, maxHeight: 1400, quality: 76, allowPdf: false },
  "/bem-km-sv/cabinets/": { maxWidth: 1920, maxHeight: 1080, quality: 78, allowPdf: false },
  "/bem-km-sv/contacts/": { maxWidth: 256, maxHeight: 256, quality: 78, allowPdf: false },
  "/bem-km-sv/reports/": { allowPdf: true },
};

const ALLOWED_IMAGE_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "tiff"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeFileName(rawName, fallback) {
  const cleaned = String(rawName || fallback)
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || fallback;
}

/**
 * Helper server-only (bukan Server Action publik):
 * - Memvalidasi folder, ukuran, format raster / magic bytes PDF
 * - Mengecilkan dimensi & mengompresi gambar ke WebP (strip EXIF) untuk menghemat kuota ImageKit
 */
export async function uploadToImageKit(file, folder, options = {}) {
  if (!file || typeof file === "string" || file.size === 0) return null;

  const preset = ALLOWED_FOLDERS[folder];
  if (!preset) {
    throw new Error("Folder tujuan upload tidak diizinkan.");
  }

  const isPdf =
    file.type === "application/pdf" ||
    (file.name && file.name.toLowerCase().endsWith(".pdf"));

  if (isPdf) {
    if (!preset.allowPdf) {
      throw new Error("File PDF hanya diizinkan pada unggahan laporan kabinet.");
    }
    if (file.size > MAX_PDF_BYTES) {
      throw new Error("Ukuran file PDF maksimal 10 MB. Untuk file lebih besar, gunakan tautan Google Drive.");
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    if (rawBuffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new Error("File PDF tidak valid atau rusak.");
    }

    const fileName = `${sanitizeFileName(file.name, "document")}.pdf`;
    const res = await imagekit.upload({
      file: rawBuffer,
      fileName,
      folder,
      useUniqueFileName: true,
    });
    return { url: res.url, fileId: res.fileId };
  }

  if (preset.allowPdf) {
    throw new Error("Laporan kabinet wajib berupa file PDF.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Ukuran file gambar maksimal 5 MB.");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  let meta;
  try {
    meta = await sharp(rawBuffer).metadata();
  } catch {
    throw new Error("File gambar tidak valid atau rusak.");
  }

  if (!meta?.format || !ALLOWED_IMAGE_FORMATS.has(meta.format)) {
    throw new Error("Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.");
  }

  const maxWidth = options.maxWidth || preset.maxWidth || 1600;
  const maxHeight = options.maxHeight || preset.maxHeight || 1600;
  const quality = options.quality || preset.quality || 76;

  const webpBuffer = await sharp(rawBuffer)
    .rotate()
    .resize(maxWidth, maxHeight, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 6 })
    .toBuffer();

  const fileName = `${sanitizeFileName(file.name, "image")}.webp`;
  const res = await imagekit.upload({
    file: webpBuffer,
    fileName,
    folder,
    useUniqueFileName: true,
  });
  return { url: res.url, fileId: res.fileId };
}

/**
 * Hapus file lama di ImageKit agar tidak menumpuk (hemat kuota storage gratis).
 */
export async function deleteFromImageKit(fileId) {
  if (!fileId || typeof fileId !== "string") return;
  try {
    await imagekit.deleteFile(fileId);
  } catch (err) {
    console.warn("[ImageKit] Gagal menghapus file lama:", fileId, err?.message || err);
  }
}

export async function deleteManyFromImageKit(fileIds = []) {
  const unique = Array.from(new Set(fileIds.filter((id) => typeof id === "string" && id.trim())));
  if (unique.length === 0) return;
  await Promise.allSettled(unique.map((id) => deleteFromImageKit(id)));
}
