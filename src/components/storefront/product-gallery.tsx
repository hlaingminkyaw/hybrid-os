"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = images[activeIndex] ?? images[0];

  if (!current) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-xl border bg-muted">
        <div className="flex flex-col items-center gap-2 text-muted-foreground/60">
          <ImageIcon className="size-12" />
          <span className="text-xs">ပစ္စည်းပုံ မရှိသေးပါ</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="aspect-square w-full overflow-hidden rounded-xl border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current}
          alt={title}
          className="size-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square overflow-hidden rounded-lg border bg-muted transition ${
                idx === activeIndex
                  ? "border-primary ring-2 ring-primary/40"
                  : "opacity-75 hover:opacity-100"
              }`}
              aria-label={`ပုံ ${idx + 1} ကြည့်ရန်`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${title} ${idx + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
