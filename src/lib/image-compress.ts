"use client";

export interface CompressImageOptions {
  /** Max width or height in pixels (default 1200). */
  maxDimension?: number;
  /** Output quality 0..1 (default 0.8). */
  quality?: number;
}

export interface CompressedImageResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

/**
 * Compress and resize an image in the browser to WebP (fallback JPEG) before upload.
 * Keeps uploads tiny and fast on low-bandwidth Myanmar mobile networks.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {},
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1200;
  const quality = options.quality ?? 0.8;
  const originalBytes = file.size;

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        file,
        originalBytes,
        compressedBytes: file.size,
        width: bitmap.width,
        height: bitmap.height,
      };
    }

    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (b) => {
          if (b && b.size > 0) {
            resolve(b);
            return;
          }
          // Fallback to JPEG if WebP encoding isn't supported
          canvas.toBlob((jpg) => resolve(jpg), "image/jpeg", quality);
        },
        "image/webp",
        quality,
      );
    });

    if (!blob) {
      return {
        file,
        originalBytes,
        compressedBytes: file.size,
        width,
        height,
      };
    }

    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
    const compressedFile = new File([blob], `${baseName}.${ext}`, {
      type: blob.type,
      lastModified: Date.now(),
    });

    // If compression somehow grew an already-tiny image, keep original
    if (compressedFile.size >= originalBytes && scale === 1) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        width: bitmap.width,
        height: bitmap.height,
      };
    }

    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
      width,
      height,
    };
  } finally {
    bitmap.close();
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
