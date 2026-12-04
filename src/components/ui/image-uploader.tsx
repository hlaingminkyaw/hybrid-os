"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  compressImageFile,
  formatFileSize,
} from "@/lib/image-compress";
import type { UploadFolder } from "@/services/upload.service";

interface ImageUploaderProps {
  folder: UploadFolder;
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
  maxDimension?: number;
  label?: string;
}

export function ImageUploader({
  folder,
  value,
  onChange,
  maxFiles = 5,
  maxDimension = 1200,
  label = "ပုံရွေးချယ်တင်ရန်",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const remaining = Math.max(0, maxFiles - value.length);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.length === 0) return;

    const filesToUpload = selected.slice(0, remaining);
    if (selected.length > remaining) {
      toast.warning(`အများဆုံး ပုံ ${maxFiles} ပုံအထိသာ တင်နိုင်ပါသည်။`);
    }

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const rawFile of filesToUpload) {
        const compressed = await compressImageFile(rawFile, { maxDimension });
        const formData = new FormData();
        formData.append("file", compressed.file);
        formData.append("folder", folder);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json()) as {
          url?: string;
          error?: string;
        };

        if (!res.ok || !data.url) {
          toast.error(data.error || "ပုံတင်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
          continue;
        }

        uploadedUrls.push(data.url);
        if (compressed.compressedBytes < compressed.originalBytes) {
          toast.success(
            `ပုံတင်ပြီးပါပြီ (${formatFileSize(compressed.originalBytes)} → ${formatFileSize(compressed.compressedBytes)})`,
          );
        } else {
          toast.success("ပုံတင်ပြီးပါပြီ။");
        }
      }

      if (uploadedUrls.length > 0) {
        onChange([...value, ...uploadedUrls]);
      }
    } catch {
      toast.error("ပုံချုံ့ခြင်း သို့မဟုတ် တင်ခြင်းတွင် အမှားဖြစ်ပွားပါသည်။");
    } finally {
      setUploading(false);
    }
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={maxFiles > 1}
        onChange={handleFileSelect}
        className="hidden"
      />

      {value.length > 0 && (
        <div
          className={
            maxFiles === 1
              ? "flex items-center gap-3"
              : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
          }
        >
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square w-24 overflow-hidden rounded-lg border bg-muted sm:w-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Uploaded image ${idx + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                onClick={() => handleRemove(idx)}
                aria-label="ပုံဖျက်ရန်"
                className="absolute top-1.5 right-1.5 opacity-90 shadow-sm sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>ပုံချုံ့ပြီး တင်နေသည်...</span>
              </>
            ) : (
              <>
                <ImagePlus className="size-4" />
                <span>{label}</span>
              </>
            )}
          </Button>
          <span className="text-xs text-muted-foreground">
            WebP အလိုအလျောက် ချုံ့ပေးမည် · ကျန် {remaining}/{maxFiles} ပုံ
          </span>
        </div>
      )}
    </div>
  );
}
