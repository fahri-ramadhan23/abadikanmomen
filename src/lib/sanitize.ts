const HTML_TAG_REGEX = /<[^>]*>/g;
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeText(input: string, maxLength = 300): string {
  return input
    .replace(CONTROL_CHAR_REGEX, "")
    .replace(HTML_TAG_REGEX, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultiline(input: string, maxLength = 2000): string {
  return input
    .replace(CONTROL_CHAR_REGEX, "")
    .replace(HTML_TAG_REGEX, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

const SAFE_WEBP_DATA_URI = /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/;
const SAFE_AUDIO_DATA_URI = /^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/=]+$/;

export function sanitizeUrl(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.length <= 750_000 && SAFE_WEBP_DATA_URI.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 3_500_000 && SAFE_AUDIO_DATA_URI.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed.slice(0, 500);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString().slice(0, 500);
    }
    return null;
  } catch {
    return null;
  }
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? "");
  // Prevent spreadsheet formula execution when opened in Excel or Google Sheets
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
