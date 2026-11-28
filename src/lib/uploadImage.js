"use server";

import sharp from "sharp";
import { imagekit } from "./imagekit";

/**
 * Compress any uploaded image to WebP (quality 80) and upload to ImageKit.
 * Non-image files (e.g. PDF reports) are uploaded as-is.
 */
export async function uploadToImageKit(file, folder) {
  if (!file || typeof file === "string" || file.size === 0) return null;

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const isPdf =
    file.type === "application/pdf" ||
    (file.name && file.name.toLowerCase().endsWith(".pdf"));

  if (isPdf) {
    const res = await imagekit.upload({
      file: rawBuffer,
      fileName: file.name || "document.pdf",
      folder,
      useUniqueFileName: true,
    });
    return { url: res.url, fileId: res.fileId };
  }

  const webpBuffer = await sharp(rawBuffer)
    .rotate()
    .webp({ quality: 80 })
    .toBuffer();

  const baseName = (file.name || "image").replace(/\.[^.]+$/, "") || "image";
  const fileName = `${baseName}.webp`;

  const res = await imagekit.upload({
    file: webpBuffer,
    fileName,
    folder,
    useUniqueFileName: true,
  });
  return { url: res.url, fileId: res.fileId };
}
