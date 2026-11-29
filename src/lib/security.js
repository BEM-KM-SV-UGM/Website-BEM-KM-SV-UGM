/**
 * Validasi URL agar hanya menerima protokol http:// atau https://
 * (mencegah Stored XSS via skema javascript:, data:, vbscript:, dll.).
 */
export function validateHttpUrl(raw, { required = false, label = "URL" } = {}) {
  const value = String(raw || "").trim();
  if (!value) {
    return required ? { error: `${label} wajib diisi.` } : { value: "" };
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return { error: `${label} tidak valid. Gunakan format https://...` };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { error: `${label} hanya boleh menggunakan protokol http:// atau https://.` };
  }

  return { value: parsed.toString() };
}
