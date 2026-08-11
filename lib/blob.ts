import { put, del } from "@vercel/blob";
import sharp from "sharp";
import { randomBytes } from "crypto";

const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOC_MIME = ["application/pdf"];
export const ALLOWED_MIME = [...IMAGE_MIME, ...DOC_MIME];

const MB = 1024 * 1024;

export function sizeCapFor(kind: string, mime: string): number {
  if (mime === "application/pdf") return 25 * MB;
  if (kind === "avatar") return 2 * MB;
  return 5 * MB;
}

// Verify the real content type via magic bytes (defends against spoofed extensions/mime).
function sniff(buffer: Buffer): string | null {
  const b = buffer;
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP")
    return "image/webp";
  if (b.length > 6 && b.toString("ascii", 0, 3) === "GIF") return "image/gif";
  if (b.length > 4 && b.toString("ascii", 0, 4) === "%PDF") return "application/pdf";
  return null;
}

export type UploadResult = {
  url: string;
  objectKey: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
};

const token = () => process.env.BLOB_READ_WRITE_TOKEN;

// Validate + (for images) re-encode with sharp (strips EXIF/scripts), then upload to Vercel Blob.
export async function processAndUpload(
  buffer: Buffer,
  declaredMime: string,
  kind: string,
): Promise<UploadResult> {
  const real = sniff(buffer);
  if (!real || real !== declaredMime) {
    throw new Error("File content does not match its declared type.");
  }
  const base = `${kind || "misc"}/${Date.now()}-${randomBytes(6).toString("hex")}`;

  if (IMAGE_MIME.includes(real) && real !== "image/gif") {
    let pipeline = sharp(buffer, { failOn: "error" }).rotate();
    const meta = await pipeline.metadata();
    // Avatars are cropped to a centred square for a clean directory.
    if (kind === "avatar") {
      pipeline = pipeline.resize(512, 512, { fit: "cover", position: "centre" });
    }
    const out = await pipeline.webp({ quality: 82 }).toBuffer();
    const blob = await put(`${base}.webp`, out, {
      access: "public",
      contentType: "image/webp",
      token: token(),
    });
    return {
      url: blob.url,
      objectKey: blob.pathname,
      mime: "image/webp",
      size: out.length,
      width: kind === "avatar" ? 512 : meta.width ?? null,
      height: kind === "avatar" ? 512 : meta.height ?? null,
    };
  }

  // GIF or PDF: store as-is (already validated by magic bytes).
  const ext = real === "application/pdf" ? "pdf" : "gif";
  const blob = await put(`${base}.${ext}`, buffer, {
    access: "public",
    contentType: real,
    token: token(),
  });
  return {
    url: blob.url,
    objectKey: blob.pathname,
    mime: real,
    size: buffer.length,
    width: null,
    height: null,
  };
}

export async function deleteBlob(url: string): Promise<void> {
  try {
    await del(url, { token: token() });
  } catch {
    // best-effort: row deletion should proceed even if the object is already gone
  }
}
