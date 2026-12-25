/**
 * Sanitizes a user-supplied URL so dangerous schemes (javascript:, data:, vbscript:)
 * can never be emitted as clickable href attributes in HTML or DOCX exports.
 * Pure JS (safe in both browser and Node runtimes).
 */
export function safeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "";
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}
