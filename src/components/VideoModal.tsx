"use client";

import { useEffect, useState, useRef } from "react";
import { X, Play } from "lucide-react";

export default function VideoModal({
  videoUrl,
  posterUrl,
}: {
  videoUrl: string;
  posterUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    videoRef.current?.play().catch(() => {
      // Autoplay can be blocked by the browser; the user can press play manually.
    });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      videoRef.current?.pause();
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Play property video"
        className="group relative aspect-video w-full overflow-hidden rounded-lg bg-sand"
      >
        {posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterUrl}
            alt="Property video preview"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-ink/25 transition-colors duration-300 group-hover:bg-ink/35">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream/95 text-djerba shadow-elevated transition-transform duration-300 ease-smooth group-hover:scale-105">
            <Play size={22} className="ml-0.5" fill="currentColor" />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-md bg-ink/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-sm">
          Film the house
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-ink/90 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            aria-label="Close video"
            onClick={() => setOpen(false)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/80 transition-colors hover:border-cream/60 hover:text-cream md:right-8 md:top-8"
          >
            <X size={18} />
          </button>

          <div
            className="w-[92vw] max-w-5xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <video ref={videoRef} src={videoUrl} controls className="w-full rounded-lg shadow-elevated" />
          </div>
        </div>
      )}
    </>
  );
}
