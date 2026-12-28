import crypto from "node:crypto";

export interface PreviewTokenPayload {
  sub: string;
  section?: string;
  slug?: string;
  theme?: "light" | "dark";
  exp: number;
}

function getPreviewSecret(): string {
  const secret =
    process.env.PREVIEW_SECRET?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    "";
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("PREVIEW_SECRET is required in production");
    }
    return "dev-only-insecure-preview-secret-change-me";
  }
  return secret;
}

export function signPreviewToken(
  payload: Omit<PreviewTokenPayload, "exp">,
  ttlSeconds = 600,
): string {
  const full: PreviewTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(full), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getPreviewSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifyPreviewToken(token: string): PreviewTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getPreviewSecret())
      .update(body)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as PreviewTokenPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
