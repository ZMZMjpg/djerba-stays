"use client";

import Link from "next/link";
import PropertyCard from "./PropertyCard";
import { SearchX } from "lucide-react";
import type { Property } from "@/lib/types";
import { useLang } from "@/context/LanguageContext";

export default function PropertyGrid({
  properties,
  suggestions = [],
}: {
  properties: Property[];
  /** Places that do have stays, shown when the search finds nothing. */
  suggestions?: string[];
}) {
  const { t } = useLang();

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-djerba/20 bg-shell px-6 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-djerba/50 shadow-card">
          <SearchX size={22} />
        </span>
        <p className="mt-6 font-serif text-xl text-ink/80">{t("stays.empty")}</p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/50">{t("stays.emptySub")}</p>

        {suggestions.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">
              {t("stays.suggest")}
            </span>
            {suggestions.map((place) => (
              <Link
                key={place}
                href={"/stays?location=" + encodeURIComponent(place)}
                className="rounded-full border border-djerba/20 bg-white px-3 py-1.5 text-[12px] font-medium text-djerba transition-colors hover:bg-djerba/[0.06]"
              >
                {place}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
}
