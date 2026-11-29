/**
 * Mengubah link Google Drive (/file/d/... atau ?id=...) menjadi URL CDN langsung (lh3.googleusercontent.com)
 * yang bebas redirect & bebas blokir cookie saat dirender di <img>.
 * Link https eksternal lainnya dipertahankan apa adanya.
 */
export function normalizeExternalPhotoUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed || !/^https:\/\//i.test(trimmed)) return "";

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("drive.google.com")) {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/i);
      const idParam = parsed.searchParams.get("id");
      const fileId = fileMatch?.[1] || idParam;
      if (fileId) {
        return `https://lh3.googleusercontent.com/d/${fileId}=w1600`;
      }
    }
    return trimmed;
  } catch {
    return "";
  }
}

export function sanitizeDocumentationPhotos(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const raw = String(item || "").trim();
    if (!raw || !/^https:\/\//i.test(raw)) continue;
    if (seen.has(raw)) continue;
    seen.add(raw);
    result.push(raw);
    if (result.length >= 6) break;
  }
  return result;
}

export function sanitizeInvolvedPeople(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => ({
      name: String(item?.name || "").trim(),
      division: String(item?.division || "").trim(),
    }))
    .filter((item) => item.name.length > 0 && item.division.length > 0);
}
