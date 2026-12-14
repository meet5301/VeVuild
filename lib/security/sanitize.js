import "server-only";
const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;
const HEADER_BREAK_RE = /[\r\n\0]/;
export const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

export function hasHeaderInjection(value) {
  return HEADER_BREAK_RE.test(String(value));
}

export function cleanSingleLine(value, maxLen) {
  if (typeof value !== "string") return null;
  if (HEADER_BREAK_RE.test(value) || CONTROL_CHARS_RE.test(value)) return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function cleanMultiLine(value, maxLen) {
  if (typeof value !== "string") return null;
  if (/\0/.test(value)) return null;
  const normalized = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (normalized.length > maxLen) return null;
  return normalized;
}

export function validateHttpsUrl(value, maxLen = 500) {
  const cleaned = cleanSingleLine(value, maxLen);
  if (!cleaned) return null;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
