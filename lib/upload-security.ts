import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/constants";

export { MAX_IMAGE_BYTES } from "@/lib/constants";

function hasValidImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return true;
  }

  // WebP: "RIFF" ... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }

  // HEIC / HEIF ISO Base Media File Format: "ftyp" at offset 4..7
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return true;
  }

  return false;
}

/**
 * Validates an uploaded label image against size, MIME type, and file magic-byte signatures.
 *
 * @param file - Uploaded browser `File` metadata.
 * @param bytes - Raw binary file contents.
 * @returns Descriptive validation error string, or `null` when the file is safe and valid.
 */
export function validateUploadedImage(
  file: File,
  bytes: ArrayBuffer
): string | null {
  if (bytes.byteLength === 0) {
    return "Uploaded image file is empty.";
  }
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return "Image file exceeds the 6 MB security size limit.";
  }
  const mime = (file.type || "").toLowerCase().trim();
  if (mime && !ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
    return "Unsupported image format. Please upload JPEG, PNG, WebP, or HEIC.";
  }
  if (!hasValidImageMagicBytes(new Uint8Array(bytes))) {
    return "Invalid image content detected. Please upload a valid JPEG, PNG, WebP, or HEIC photo.";
  }
  return null;
}
