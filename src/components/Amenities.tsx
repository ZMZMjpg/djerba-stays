"use client";

import {
  Waves,
  Wind,
  Wifi,
  Car,
  Flame,
  Trees,
  UtensilsCrossed,
  WashingMachine,
  Eye,
  Umbrella,
  type LucideIcon,
} from "lucide-react";
import type { Amenity } from "@/lib/types";
import { useLang } from "@/context/LanguageContext";

const amenityIcons: Record<Amenity, LucideIcon> = {
  pool: Waves,
  "air-conditioning": Wind,
  wifi: Wifi,
  parking: Car,
  bbq: Flame,
  garden: Trees,
  kitchen: UtensilsCrossed,
  "washing-machine": WashingMachine,
  "sea-view": Eye,
  "beach-nearby": Umbrella,
};

export default function Amenities({ amenities }: { amenities: Amenity[] }) {
  const { t } = useLang();

  if (amenities.length === 0) return null;

  return (
    <div>
      <p className="eyebrow text-ink/35">{t("amenities.kicker")}</p>
      <h2 className="mt-3 font-serif text-[28px] leading-tight text-ink">{t("amenities.title")}</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {amenities.map((amenity) => {
          const Icon = amenityIcons[amenity];
          if (!Icon) return null;
          return (
            <li
              key={amenity}
              className="flex items-center gap-2.5 border-b border-ink/[0.06] pb-3 text-[13.5px] text-ink/75"
            >
              <Icon size={17} className="shrink-0 text-djerba/60" />
              {t("amenities." + amenity)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
