import "server-only";

import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const UPLOAD_FOLDERS = ["logos", "products", "slips"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB server-side ceiling

export interface UploadResult {
  url: string;
  provider: "cloudinary" | "local";
  sizeBytes: number;
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  folder: UploadFolder,
  config: { cloudName: string; apiKey: string; apiSecret: string },
): Promise<UploadResult> {
  const timestamp = Math.floor(Date.now() / 1000);
  const fullFolder = `hybrid-os/${folder}`;

  // Cloudinary signature: alphabetically sorted params + apiSecret, SHA-1 hex
  const signaturePayload = `folder=${fullFolder}&timestamp=${timestamp}${config.apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  formData.append("file", blob, `upload.${ALLOWED_MIME_TYPES[mimeType] ?? "webp"}`);
  formData.append("folder", fullFolder);
  formData.append("timestamp", String(timestamp));
  formData.append("api_key", config.apiKey);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Cloudinary upload failed (${response.status}): ${errText}`);
  }

  const json = (await response.json()) as { secure_url?: string; bytes?: number };
  if (!json.secure_url) {
    throw new Error("Cloudinary response missing secure_url");
  }

  // Inject f_auto,q_auto delivery optimization for fast Myanmar mobile loading
  const optimizedUrl = json.secure_url.replace(
    "/upload/",
    "/upload/f_auto,q_auto/",
  );

  return {
    url: optimizedUrl,
    provider: "cloudinary",
    sizeBytes: json.bytes ?? buffer.length,
  };
}

async function uploadToLocal(
  buffer: Buffer,
  ext: string,
  folder: UploadFolder,
): Promise<UploadResult> {
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, filename), buffer);

  return {
    url: `/uploads/${folder}/${filename}`,
    provider: "local",
    sizeBytes: buffer.length,
  };
}

export const uploadService = {
  isValidFolder(value: string): value is UploadFolder {
    return (UPLOAD_FOLDERS as readonly string[]).includes(value);
  },

  async uploadImage(file: File, folder: UploadFolder): Promise<UploadResult> {
    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      throw new Error(
        "ပံ့ပိုးသော ပုံအမျိုးအစားများမှာ WebP, JPG, PNG, AVIF ဖြစ်ပါသည်။",
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      throw new Error("ပုံအရွယ်အစားသည် 5MB ထက် မကျော်ရပါ။");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const cloudinary = getCloudinaryConfig();
    if (cloudinary) {
      return uploadToCloudinary(buffer, file.type, folder, cloudinary);
    }

    return uploadToLocal(buffer, ext, folder);
  },
};
