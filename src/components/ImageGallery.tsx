"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";

export default function ImageGallery({
  images,
  propertyName,
}: {
  images: string[];
  propertyName: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const showNext = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % images.length)),
    [images.length]
  );
  const showPrev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (openIndex === null) return;

    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openIndex, close, showNext, showPrev]);

  const visible = images.slice(0, 5);

  return (
    <>
      <div
        className={
          visible.length === 1
            ? ""
            : "grid grid-cols-2 gap-2 md:h-[520px] md:grid-cols-4 md:grid-rows-2"
        }
      >
        {visible.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
            className={
              "group relative overflow-hidden rounded-md bg-sand " +
              (i === 0
                ? visible.length === 1
                  ? "aspect-[16/9] w-full"
                  : "col-span-2 h-[240px] sm:h-[320px] md:col-span-2 md:row-span-2 md:h-full"
                : "h-[100px] sm:h-[130px] md:h-full")
            }
          >
            <Image
              src={src}
              alt={`${propertyName} photo ${i + 1}`}
              fill
              sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
              priority={i === 0}
              className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.04]"
            />
            {i === 0 && (
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-cream/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink shadow-sm transition-colors duration-300 group-hover:bg-white">
                <Images size={12} />
                {images.length} photos
              </span>
            )}
          </button>
        ))}
      </div>

      {openIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-ink/90 backdrop-blur-sm"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`${propertyName} photo gallery`}
        >
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-5 text-cream md:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/60">
              {propertyName}
            </p>
            <button
              type="button"
              aria-label="Close gallery"
              onClick={close}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/80 transition-colors hover:border-cream/60 hover:text-cream"
            >
              <X size={18} />
            </button>
          </div>

          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 text-cream/70 transition-colors hover:border-cream/60 hover:text-cream md:left-8"
          >
            <ChevronLeft size={20} />
          </button>

          <div
            className="relative h-[68vh] w-[88vw] max-w-5xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[openIndex]}
              alt={`${propertyName} photo ${openIndex + 1}`}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>

          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 text-cream/70 transition-colors hover:border-cream/60 hover:text-cream md:right-8"
          >
            <ChevronRight size={20} />
          </button>

          <p className="absolute bottom-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/60">
            {String(openIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </p>
        </div>
      )}
    </>
  );
}
