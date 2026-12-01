/**
 * Escapes HTML special characters to prevent HTML injection / XSS in emails and templates.
 */
export function escapeHtml(input: unknown): string {
  const str = String(input ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const ALLOWED_KYC_DOC_TYPES = ["aadhaar", "pan", "driving_licence", "college_id", "passport"] as const;

/**
 * Validates that a string is a safe UUID or slug identifier (prevents PostgREST filter injection).
 */
export function isSafeIdentifier(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[a-zA-Z0-9_-]{1,128}$/.test(value.trim());
}

/**
 * Sanitizes a cell for CSV export against spreadsheet formula injection (=, +, -, @, tab, CR)
 * and properly escapes embedded double-quotes per RFC 4180.
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? "").replace(/[\r\n]+/g, " ");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}
