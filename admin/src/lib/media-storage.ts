import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

export interface StoredFileResult {
  filename: string;
  url: string;
  storageProvider: "local" | "cloudinary";
  storageKey: string;
  kind: "image" | "pdf" | "video";
  size: number;
}

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_PDF_MIMES = new Set(["application/pdf"]);
const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function detectMediaKind(mime: string): "image" | "pdf" | "video" | null {
  if (ALLOWED_IMAGE_MIMES.has(mime)) return "image";
  if (ALLOWED_PDF_MIMES.has(mime)) return "pdf";
  if (ALLOWED_VIDEO_MIMES.has(mime)) return "video";
  return null;
}

export function validateFileSignature(
  buffer: Buffer,
  mime: string,
): { valid: boolean; reason?: string } {
  if (buffer.length < 4) {
    return { valid: false, reason: "File appears empty or corrupted" };
  }
  if (mime === "application/pdf") {
    const header = buffer.subarray(0, 5).toString("ascii");
    if (!header.startsWith("%PDF-")) {
      return { valid: false, reason: "Invalid PDF signature" };
    }
    return { valid: true };
  }
  if (mime === "image/png") {
    const sig = buffer.subarray(0, 4);
    if (sig[0] !== 0x89 || sig[1] !== 0x50 || sig[2] !== 0x4e || sig[3] !== 0x47) {
      return { valid: false, reason: "Invalid PNG signature" };
    }
    return { valid: true };
  }
  if (mime === "image/jpeg") {
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
      return { valid: false, reason: "Invalid JPEG signature" };
    }
    return { valid: true };
  }
  if (mime === "image/gif") {
    const header = buffer.subarray(0, 4).toString("ascii");
    if (header !== "GIF8") {
      return { valid: false, reason: "Invalid GIF signature" };
    }
    return { valid: true };
  }
  if (mime === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    if (riff !== "RIFF" || webp !== "WEBP") {
      return { valid: false, reason: "Invalid WebP signature" };
    }
    return { valid: true };
  }
  if (mime === "image/avif") {
    const box = buffer.subarray(4, 8).toString("ascii");
    if (box !== "ftyp") {
      return { valid: false, reason: "Invalid AVIF signature" };
    }
    return { valid: true };
  }
  if (mime === "video/mp4") {
    const box = buffer.subarray(4, 8).toString("ascii");
    if (box !== "ftyp") {
      return { valid: false, reason: "Invalid MP4 signature" };
    }
    return { valid: true };
  }
  if (mime === "video/webm") {
    if (
      buffer[0] !== 0x1a ||
      buffer[1] !== 0x45 ||
      buffer[2] !== 0xdf ||
      buffer[3] !== 0xa3
    ) {
      return { valid: false, reason: "Invalid WebM signature" };
    }
    return { valid: true };
  }
  return { valid: false, reason: "Unsupported MIME type" };
}

export function validateSizeLimit(
  size: number,
  kind: "image" | "pdf" | "video",
): string | null {
  if (size <= 0) return "Uploaded file is empty";
  if (kind === "image" && size > MAX_IMAGE_BYTES) {
    return "Images must be 10 MB or smaller";
  }
  if (kind === "pdf" && size > MAX_PDF_BYTES) {
    return "PDF documents must be 15 MB or smaller";
  }
  if (kind === "video" && size > MAX_VIDEO_BYTES) {
    return "Videos must be 50 MB or smaller";
  }
  return null;
}

export function getLocalUploadDir(): string {
  const configured = process.env.LOCAL_UPLOAD_DIR?.trim();
  if (configured) {
    return path.resolve(process.cwd(), configured);
  }
  return path.resolve(process.cwd(), "../public/uploads");
}

export function getStorageProvider(): "local" | "cloudinary" {
  const explicit = process.env.MEDIA_STORAGE_PROVIDER?.trim().toLowerCase();
  if (explicit === "cloudinary") return "cloudinary";
  if (explicit === "local") return "local";
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return "cloudinary";
  }
  return "local";
}

function safeExt(originalName: string, mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
    "application/pdf": ".pdf",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
  };
  return map[mime] || path.extname(originalName).toLowerCase() || ".bin";
}

export async function storeUploadedFile(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  category?: string;
}): Promise<StoredFileResult> {
  const kind = detectMediaKind(params.mimeType);
  if (!kind) {
    throw new Error("Unsupported file type");
  }
  const sizeError = validateSizeLimit(params.buffer.length, kind);
  if (sizeError) {
    throw new Error(sizeError);
  }
  const sigCheck = validateFileSignature(params.buffer, params.mimeType);
  if (!sigCheck.valid) {
    throw new Error(sigCheck.reason || "Invalid file contents");
  }

  const ext = safeExt(params.originalName, params.mimeType);
  const baseSlug = path
    .basename(params.originalName, path.extname(params.originalName))
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "asset";
  const uniqueSuffix = crypto.randomBytes(6).toString("hex");
  const filename = `${baseSlug}-${uniqueSuffix}${ext}`;
  const provider = getStorageProvider();

  if (provider === "cloudinary") {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const folder = process.env.CLOUDINARY_FOLDER?.trim() || "portfolio-cms";
    const resourceType =
      kind === "video" ? "video" : kind === "pdf" ? "raw" : "image";

    const uploaded = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: `${baseSlug}-${uniqueSuffix}`,
          resource_type: resourceType,
          overwrite: false,
        },
        (err, result) => {
          if (err || !result) return reject(err || new Error("Upload failed"));
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        },
      );
      stream.end(params.buffer);
    });

    return {
      filename,
      url: uploaded.secure_url,
      storageProvider: "cloudinary",
      storageKey: uploaded.public_id,
      kind,
      size: params.buffer.length,
    };
  }

  // Local storage provider
  const dir = getLocalUploadDir();
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, params.buffer);

  return {
    filename,
    url: `/uploads/${filename}`,
    storageProvider: "local",
    storageKey: filename,
    kind,
    size: params.buffer.length,
  };
}

export async function removeStoredFile(params: {
  storageProvider: "local" | "cloudinary";
  storageKey: string;
  kind: "image" | "pdf" | "video";
}): Promise<void> {
  if (params.storageProvider === "cloudinary") {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const resourceType =
      params.kind === "video"
        ? "video"
        : params.kind === "pdf"
          ? "raw"
          : "image";
    await cloudinary.uploader.destroy(params.storageKey, {
      resource_type: resourceType,
    });
    return;
  }

  const dir = getLocalUploadDir();
  const safeKey = path.basename(params.storageKey);
  const fullPath = path.join(dir, safeKey);
  try {
    await fs.unlink(fullPath);
  } catch {
    // Ignore missing files on disk
  }
}
