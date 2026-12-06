"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { stayCategories } from "@/lib/categories";
import type { SiteImages } from "@/lib/site-images";
import { useLang } from "@/context/LanguageContext";
import Reveal from "./Reveal";

export default function Categories({
  images,
  script,
  title,
}: {
  images: SiteImages;
  script?: string;
  title?: string;
}) {
  const { t } = useLang();
  const heading = title && title.trim() ? title : t("home.categories.title");
  const note = script && script.trim() ? script : t("home.categories.script");

  return (
    <section className="container-page py-20 md:py-28">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="hand-annotation">{note}</p>
          <h2 className="mt-2 text-display-sm text-ink">{heading}</h2>
        </div>
        <Link
          href="/stays"
          className="link-underline mb-2 hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-djerba sm:inline-block"
        >
          {t("home.categories.all")}
        </Link>
      </Reveal>

      <div className="hide-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
        {stayCategories.map((category, index) => {
          const image = images["category-" + category.slug];
          const label = t("cat." + category.slug + ".label");

          return (
            <Reveal
              key={category.slug}
              delay={index * 70}
              className="min-w-[68%] snap-start sm:min-w-[46%] md:min-w-0"
            >
              <Link
                href={`/stays?category=${category.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-lg bg-sand"
              >
                {image ? (
                  <Image
                    src={image}
                    alt={label}
                    fill
                    sizes="(min-width: 768px) 33vw, 68vw"
                    className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.06]"
                  />
                ) : (
                  <div className="tile-placeholder absolute inset-0 flex items-center justify-center transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.04]">
                    <span className="font-serif text-[76px] leading-none text-white/20">0{index + 1}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent transition-opacity duration-500 group-hover:opacity-95" />

                <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-cream/95 text-djerba opacity-0 transition-all duration-400 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight size={15} />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="font-serif text-[22px] leading-tight text-cream">{label}</h3>
                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                    {t("cat." + category.slug + ".note")}
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
