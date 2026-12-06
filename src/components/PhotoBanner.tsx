"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

export default function PhotoBanner({
  images,
  headline,
  subtext,
}: {
  images: string[] | undefined;
  headline: string;
  subtext: string;
}) {
  const { t } = useLang();
  const safeImages = images ?? [];
  const [index, setIndex] = useState(0);
  const hasMultiple = safeImages.length > 1;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % safeImages.length);
  }, [safeImages.length]);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  }, [safeImages.length]);

  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [hasMultiple, next]);

  if (safeImages.length === 0) return null;

  return (
    <section className="relative h-[68vh] min-h-[440px] w-full overflow-hidden bg-djerba-dark md:h-[76vh]">
      {safeImages.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src + i}
          src={src}
          alt={headline}
          className={
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-smooth " +
            (i === index ? "opacity-100 animate-kenburns" : "opacity-0")
          }
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/25 to-ink/10" />

      <div className="container-page relative flex h-full flex-col justify-end pb-12 md:pb-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-cream/65">{t("banner.eyebrow")}</p>
          <h2 className="mt-4 text-display-md text-cream">{headline}</h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-cream/75">{subtext}</p>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {safeImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={"Go to photo " + (i + 1)}
                className={
                  "h-[3px] rounded-full transition-all duration-500 ease-smooth " +
                  (i === index ? "w-8 bg-cream" : "w-4 bg-cream/35 hover:bg-cream/60")
                }
              />
            ))}
            {hasMultiple && (
              <span className="ml-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/60">
                {String(index + 1).padStart(2, "0")} / {String(safeImages.length).padStart(2, "0")}
              </span>
            )}
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/80 transition-colors duration-300 hover:border-cream/70 hover:bg-cream/10 hover:text-cream"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/80 transition-colors duration-300 hover:border-cream/70 hover:bg-cream/10 hover:text-cream"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
