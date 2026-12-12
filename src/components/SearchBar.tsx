"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, BedDouble, Waves, Search, Map as MapIcon, CalendarDays } from "lucide-react";
import MapSearchModal from "./MapSearchModal";
import { useLang } from "@/context/LanguageContext";
import { todayIso } from "@/lib/validation";

export default function SearchBar({ category }: { category?: string }) {
  const router = useRouter();
  const { t } = useLang();
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [pool, setPool] = useState("");
  const [mapOpen, setMapOpen] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(todayIso());
  }, []);

  const bedroomOptions = [
    { value: "", label: t("search.anySize") },
    { value: "1", label: "S+1" },
    { value: "2", label: "S+2" },
    { value: "3", label: "S+3" },
    { value: "4", label: t("search.opt4") },
  ];

  const poolOptions = [
    { value: "", label: t("search.poolAny") },
    { value: "yes", label: t("search.withPool") },
    { value: "no", label: t("search.noPool") },
  ];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (checkIn) params.set("checkIn", checkIn);
    if (bedrooms) params.set("bedrooms", bedrooms);
    if (pool) params.set("pool", pool);
    // Keep the category the guest arrived from, so the list stays filtered.
    if (category) params.set("category", category);
    router.push(`/stays?${params.toString()}`);
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-ink/[0.07] bg-cream/95 p-3 shadow-card backdrop-blur-sm sm:p-4"
      >
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor="search-location" className="field-label">
              {t("search.where")}
            </label>
            <div className="flex items-center gap-2.5 rounded-md border border-djerba/15 bg-white px-3.5 py-3 transition-colors focus-within:border-djerba/45">
              <MapPin size={17} className="shrink-0 text-djerba/50" />
              <input
                id="search-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t("search.placeholder")}
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink/40 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="search-date" className="field-label">
              {t("search.checkIn")}
            </label>
            <div className="flex items-center gap-2.5 rounded-md border border-djerba/15 bg-white px-3.5 py-3 transition-colors focus-within:border-djerba/45">
              <CalendarDays size={17} className="shrink-0 text-djerba/50" />
              <input
                id="search-date"
                type="date"
                min={today || undefined}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-transparent text-sm text-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="search-bedrooms" className="field-label">
              {t("search.size")}
            </label>
            <div className="flex items-center gap-2.5 rounded-md border border-djerba/15 bg-white px-3.5 py-3 transition-colors focus-within:border-djerba/45">
              <BedDouble size={17} className="shrink-0 text-djerba/50" />
              <select
                id="search-bedrooms"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full cursor-pointer bg-transparent text-sm text-ink focus:outline-none"
              >
                {bedroomOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="search-pool" className="field-label">
              {t("search.pool")}
            </label>
            <div className="flex items-center gap-2.5 rounded-md border border-djerba/15 bg-white px-3.5 py-3 transition-colors focus-within:border-djerba/45">
              <Waves size={17} className="shrink-0 text-djerba/50" />
              <select
                id="search-pool"
                value={pool}
                onChange={(e) => setPool(e.target.value)}
                className="w-full cursor-pointer bg-transparent text-sm text-ink focus:outline-none"
              >
                {poolOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-djerba/20 px-5 py-3 text-[12px] font-semibold text-djerba transition-colors duration-300 hover:bg-djerba/[0.05]"
          >
            <MapIcon size={15} />
            {t("search.map")}
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-djerba px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors duration-300 hover:bg-djerba-dark"
          >
            <Search size={15} />
            {t("search.submit")}
          </button>
        </div>
      </form>

      {mapOpen && <MapSearchModal onClose={() => setMapOpen(false)} />}
    </>
  );
}
