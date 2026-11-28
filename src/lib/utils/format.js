// Helper format umum.

export function formatDate(value, options) {
  if (!value) {
    return "";
  }

  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    options ?? { day: "numeric", month: "long", year: "numeric" }
  ).format(date);
}

/**
 * Format nama/username menjadi Title Case (huruf pertama setiap kata kapital),
 * misal: "ahmad rizwan hamka" -> "Ahmad Rizwan Hamka".
 */
export function formatTitleCaseName(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
