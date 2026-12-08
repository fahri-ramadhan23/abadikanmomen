"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: string;
  url: string;
  caption: string | null;
}

export function GalleryWithLightbox({
  photos,
  frameClassName,
}: {
  photos: GalleryItem[];
  frameClassName?: string;
}) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx + 1) % photos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + photos.length) % photos.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  const current = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={photo.caption || `Lihat foto galeri ${index + 1}`}
            className={cn(
              "group relative aspect-[4/5] w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
              frameClassName
            )}
          >
            <Image
              src={photo.url}
              alt={photo.caption || `Foto pernikahan ${index + 1}`}
              fill
              sizes="(max-width: 640px) 50vw, 33vw"
              loading="lazy"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {current && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan penuh foto galeri"
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Tutup galeri"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-ivory hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {photos.length > 1 ? (
            <button
              type="button"
              onClick={() =>
                setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
              }
              aria-label="Foto sebelumnya"
              className="absolute left-3 rounded-full bg-white/15 p-2.5 text-ivory hover:bg-white/25 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}

          <div className="max-w-3xl text-center">
            <div className="relative h-[68vh] w-[86vw] max-w-2xl">
              <Image
                src={current.url}
                alt={current.caption || "Foto galeri pernikahan"}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            {current.caption ? (
              <p className="mt-3 text-sm text-ivory/85">{current.caption}</p>
            ) : null}
          </div>

          {photos.length > 1 ? (
            <button
              type="button"
              onClick={() =>
                setActiveIndex((activeIndex + 1) % photos.length)
              }
              aria-label="Foto berikutnya"
              className="absolute right-3 rounded-full bg-white/15 p-2.5 text-ivory hover:bg-white/25 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
