const UNSAFE_HTML_PATTERN =
  /<\s*\/?\s*(script|iframe|object|embed|style|link|meta|svg|form)[^>]*>/gi;
const EVENT_HANDLER_PATTERN = /\son[a-z]+\s*=/gi;
const DANGEROUS_SCHEME_PATTERN = /^\s*(javascript|vbscript|data:text\/html)\s*:/i;

export function sanitizePlainText(value: string, maxLength = 5000): string {
  return value
    .replace(/\u0000/g, "")
    .replace(UNSAFE_HTML_PATTERN, "")
    .replace(EVENT_HANDLER_PATTERN, " ")
    .slice(0, maxLength);
}

export function sanitizeCodeText(value: string, maxLength = 4000): string {
  return value.replace(/\u0000/g, "").slice(0, maxLength);
}

export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (DANGEROUS_SCHEME_PATTERN.test(trimmed)) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return ["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return isSafeUrl(trimmed) ? trimmed : "";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
