"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Waves, MapPin, Users, BedDouble, CalendarClock } from "lucide-react";
import type { Property } from "@/lib/types";
import { useLang } from "@/context/LanguageContext";
import { formatDate } from "@/lib/i18n";

export default function PropertyCard({ property }: { property: Property }) {
  const { t, lang } = useLang();
  const hasPool = property.amenities?.includes("pool");
  const isRented = property.rented === true;

  return (
    <Link href={`/stays/${property.slug}`} className="group block">
      <article>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-sand">
          <Image
            src={property.media.coverImage}
            alt={property.name}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" />

          {hasPool && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-cream/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-djerba shadow-sm backdrop-blur-sm">
              <Waves size={12} />
              {t("amenities.pool")}
            </span>
          )}

          {isRented && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream shadow-sm backdrop-blur-sm">
              <CalendarClock size={12} />
              {t("detail.rented")}
            </span>
          )}

          <span className="absolute bottom-3 left-3 inline-flex items-baseline gap-1 rounded-md bg-cream/95 px-2.5 py-1.5 text-[13px] font-semibold text-ink shadow-sm backdrop-blur-sm">
            {property.price} TND
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink/45">
              {t("detail.perNight")}
            </span>
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-serif text-[19px] leading-snug text-ink transition-colors duration-300 group-hover:text-djerba">
              {property.name}
            </h3>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink/55">
              <MapPin size={13} className="shrink-0 text-djerba/50" />
              <span className="truncate">{property.location}</span>
            </p>
            <p className="mt-2 flex items-center gap-3 text-[12px] text-ink/50">
              <span className="inline-flex items-center gap-1.5">
                <Users size={13} className="text-djerba/40" />
                {property.guests} {t("unit.guest")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BedDouble size={13} className="text-djerba/40" />
                {property.bedrooms} {t("unit.bed")}
              </span>
            </p>
            {isRented && property.availableFrom && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-sand px-2 py-1 text-[11.5px] font-medium text-djerba">
                <CalendarClock size={12} />
                {t("detail.rentedUntil", { date: formatDate(lang, property.availableFrom) })}
              </p>
            )}
          </div>

          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-djerba transition-all duration-400 ease-smooth group-hover:border-djerba group-hover:bg-djerba group-hover:text-cream">
            <ArrowUpRight size={15} />
          </span>
        </div>
      </article>
    </Link>
  );
}
