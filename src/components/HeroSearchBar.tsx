"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Map as MapIcon } from "lucide-react";
import MapSearchModal from "./MapSearchModal";
import { useLang } from "@/context/LanguageContext";

export default function HeroSearchBar() {
  const router = useRouter();
  const { t } = useLang();
  const [location, setLocation] = useState("");
  const [mapOpen, setMapOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    router.push("/stays?" + params.toString());
  }

  return (
    <div className="flex w-full flex-col items-center">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-[560px] items-center gap-1.5 rounded-xl bg-cream p-1.5 shadow-float ring-1 ring-white/40"
      >
        <MapPin size={18} className="ml-3.5 hidden shrink-0 text-djerba/50 sm:block" />
        <label htmlFor="hero-location" className="sr-only">
          {t("heroSearch.sr")}
        </label>
        <input
          id="hero-location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={t("heroSearch.ph")}
          className="min-w-0 flex-1 bg-transparent px-3.5 py-3.5 text-[15px] text-ink placeholder:text-ink/40 focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t("search.submit")}
          className="group flex shrink-0 items-center gap-2 rounded-lg bg-djerba px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream transition-colors duration-300 hover:bg-djerba-dark"
        >
          <Search size={16} className="transition-transform duration-300 ease-smooth group-hover:scale-110" />
          <span className="hidden sm:inline">{t("heroSearch.search")}</span>
        </button>
      </form>

      <button
        type="button"
        onClick={() => setMapOpen(true)}
        className="group mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/90 transition-colors hover:text-cream"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-cream/35 transition-colors duration-300 group-hover:border-cream/70 group-hover:bg-cream/10">
          <MapIcon size={13} />
        </span>
        {t("heroSearch.map")}
      </button>

      {mapOpen && <MapSearchModal onClose={() => setMapOpen(false)} />}
    </div>
  );
}
