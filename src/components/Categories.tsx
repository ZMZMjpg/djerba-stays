"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { CategoryTileShape, StayCategory } from "@/lib/types";
import { categoryLabel, categoryNote } from "@/lib/categories";
import type { SiteImages } from "@/lib/site-images";
import { useLang } from "@/context/LanguageContext";
import Reveal from "./Reveal";

export default function Categories({
  categories,
  images,
  script,
  title,
  shape = "compact",
}: {
  categories: StayCategory[];
  images: SiteImages;
  script?: string;
  title?: string;
  shape?: CategoryTileShape;
}) {
  const { t, lang } = useLang();
  const heading = title && title.trim() ? title : t("home.categories.title");
  const scriptLine = script && script.trim() ? script : t("home.categories.script");
  const visible = categories.filter((category) => !category.hidden);

  if (visible.length === 0) return null;

  const large = shape === "large";

  return (
    <section className={large ? "container-page py-20 md:py-28" : "container-page py-14 md:py-20"}>
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="hand-annotation">{scriptLine}</p>
          <h2 className="mt-2 text-display-sm text-ink">{heading}</h2>
        </div>
        <Link
          href="/stays"
          className="link-underline mb-2 hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-djerba sm:inline-block"
        >
          {t("home.categories.all")}
        </Link>
      </Reveal>

      <div
        className={
          large
            ? "mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5"
            : "mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {visible.map((category, index) => {
          const label = categoryLabel(category, lang);
          const noteText = categoryNote(category, lang);
          const image = category.image || images["category-" + category.slug] || "";

          if (!image) {
            return (
              <Reveal key={category.slug} delay={index * 60}>
                <Link
                  href={`/stays?category=${encodeURIComponent(category.slug)}`}
                  className="group flex h-full items-center justify-between gap-4 rounded-lg border border-ink/[0.08] bg-white px-5 py-4 transition-all duration-300 hover:border-djerba/30 hover:bg-shell/60"
                >
                  <span className="min-w-0">
                    <span className="block font-serif text-[17px] leading-snug text-ink transition-colors group-hover:text-djerba">
                      {label}
                    </span>
                    {noteText && (
                      <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                        {noteText}
                      </span>
                    )}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-djerba transition-all duration-300 group-hover:border-djerba group-hover:bg-djerba group-hover:text-cream">
                    <ArrowUpRight size={14} />
                  </span>
                </Link>
              </Reveal>
            );
          }

          return (
            <Reveal key={category.slug} delay={index * 60}>
              <Link
                href={`/stays?category=${encodeURIComponent(category.slug)}`}
                className={
                  "group relative block overflow-hidden rounded-lg bg-sand " +
                  (large ? "aspect-[3/4]" : "aspect-[4/3]")
                }
              >
                <Image
                  src={image}
                  alt={label}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent transition-opacity duration-500 group-hover:opacity-95" />

                <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-cream/95 text-djerba opacity-0 transition-all duration-400 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight size={15} />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className={large ? "font-serif text-[22px] leading-tight text-cream" : "font-serif text-[19px] leading-tight text-cream"}>
                    {label}
                  </h3>
                  {noteText && (
                    <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                      {noteText}
                    </p>
                  )}
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
