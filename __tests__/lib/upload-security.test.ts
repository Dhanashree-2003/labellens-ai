import { MAX_IMAGE_BYTES, validateUploadedImage } from "@/lib/upload-security";

function createBytes(prefix: number[], totalLength = 16): ArrayBuffer {
  const bytes = new Uint8Array(totalLength);
  bytes.set(prefix);
  return bytes.buffer;
}

describe("validateUploadedImage", () => {
  it("accepts valid JPEG, PNG, WebP, and HEIC images", () => {
    const jpeg = createBytes([0xff, 0xd8, 0xff, 0xe0]);
    const png = createBytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webp = createBytes([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const heic = createBytes([
      0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63,
    ]);

    expect(
      validateUploadedImage(new File([jpeg], "label.jpg", { type: "image/jpeg" }), jpeg)
    ).toBeNull();
    expect(
      validateUploadedImage(new File([png], "label.png", { type: "image/png" }), png)
    ).toBeNull();
    expect(
      validateUploadedImage(new File([webp], "label.webp", { type: "image/webp" }), webp)
    ).toBeNull();
    expect(
      validateUploadedImage(new File([heic], "label.heic", { type: "image/heic" }), heic)
    ).toBeNull();
  });

  it("rejects empty files and files exceeding MAX_IMAGE_BYTES", () => {
    const empty = new ArrayBuffer(0);
    expect(
      validateUploadedImage(new File([empty], "empty.jpg", { type: "image/jpeg" }), empty)
    ).toBe("Uploaded image file is empty.");

    const oversized = new ArrayBuffer(MAX_IMAGE_BYTES + 1);
    expect(
      validateUploadedImage(
        new File([oversized], "huge.jpg", { type: "image/jpeg" }),
        oversized
      )
    ).toBe("Image file exceeds the 6 MB security size limit.");
  });

  it("rejects unsupported MIME types and spoofed magic bytes", () => {
    const jpeg = createBytes([0xff, 0xd8, 0xff]);
    expect(
      validateUploadedImage(new File([jpeg], "doc.pdf", { type: "application/pdf" }), jpeg)
    ).toBe("Unsupported image format. Please upload JPEG, PNG, WebP, or HEIC.");

    const fakePng = createBytes([0x25, 0x50, 0x44, 0x46]); // %PDF
    expect(
      validateUploadedImage(new File([fakePng], "fake.png", { type: "image/png" }), fakePng)
    ).toBe(
      "Invalid image content detected. Please upload a valid JPEG, PNG, WebP, or HEIC photo."
    );
  });
});
