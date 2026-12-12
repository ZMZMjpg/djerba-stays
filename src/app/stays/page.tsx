import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PropertyGrid from "@/components/PropertyGrid";
import SearchBar from "@/components/SearchBar";
import Reveal from "@/components/Reveal";
import Link from "next/link";
import { X } from "lucide-react";
import { getPublishedProperties } from "@/lib/properties";
import { distanceKm } from "@/lib/geo";
import {
  categoryDescription,
  categoryLabel,
  findCategory,
  getPublicCategories,
  propertyInCategory,
} from "@/lib/categories";
import { matchesText, normalizeSearch } from "@/lib/search";
import { getTranslator } from "@/lib/i18n-server";

export const metadata = {
  title: "All Stays",
  description: "Browse premium villas, houses, and traditional stays across Djerba, Tunisia.",
};

interface StaysPageProps {
  searchParams: Promise<{
    location?: string;
    bedrooms?: string;
    pool?: string;
    beach?: string;
    category?: string;
    checkIn?: string;
    lat?: string;
    lng?: string;
    radius?: string;
  }>;
}

export default async function StaysPage({ searchParams }: StaysPageProps) {
  const params = await searchParams;
  const [{ t, lang }, allProperties, categories] = await Promise.all([
    getTranslator(),
    getPublishedProperties(),
    getPublicCategories(),
  ]);

  // Ignore malformed map filters instead of letting NaN hide every result.
  const latRaw = Number(params.lat);
  const lngRaw = Number(params.lng);
  const radiusRaw = Number(params.radius);
  const lat = Number.isFinite(latRaw) && latRaw >= -90 && latRaw <= 90 ? latRaw : null;
  const lng = Number.isFinite(lngRaw) && lngRaw >= -180 && lngRaw <= 180 ? lngRaw : null;
  const radius =
    Number.isFinite(radiusRaw) && radiusRaw > 0 && radiusRaw <= 500 ? radiusRaw : null;
  const minBedrooms = Number(params.bedrooms);
  const bedroomFilter = Number.isFinite(minBedrooms) && minBedrooms > 0 ? minBedrooms : null;
  const category = findCategory(categories, params.category ?? "");
  const categoryTitle = category ? categoryLabel(category, lang) : "";
  const categoryIntro = category ? categoryDescription(category, lang) : "";

  const filtered = allProperties.filter((property) => {
    if (category && !propertyInCategory(property, category.slug)) {
      return false;
    }
    // A typo such as "midon" still finds "Midoun", and the house name counts.
    if (params.location && !matchesText(property.location + " " + property.name, params.location)) {
      return false;
    }
    if (bedroomFilter !== null && property.bedrooms < bedroomFilter) {
      return false;
    }
    if (params.pool === "yes" && !property.amenities.includes("pool")) {
      return false;
    }
    if (params.pool === "no" && property.amenities.includes("pool")) {
      return false;
    }
    if (params.beach === "yes" && !property.amenities.includes("beach-nearby")) {
      return false;
    }
    if (lat !== null && lng !== null && radius !== null) {
      if (property.latitude === undefined || property.longitude === undefined) return false;
      if (distanceKm(lat, lng, property.latitude, property.longitude) > radius) return false;
    }
    return true;
  });

  // Places the site does have, offered when a search finds nothing.
  const knownPlaces = params.location
    ? Array.from(new Set(allProperties.map((entry) => entry.location.trim()).filter(Boolean)))
        .filter((place) => normalizeSearch(place) !== normalizeSearch(params.location ?? ""))
        .slice(0, 4)
    : [];

  return (
    <>
      <Header />
      <main className="pb-24">
        <section className="border-b border-ink/[0.06] bg-shell pb-8 pt-[104px] md:pt-[120px]">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="hand-annotation">{t("stays.script")}</p>
                <h1 className="mt-2 text-display-sm text-ink">{category ? categoryTitle : t("stays.all")}</h1>
                <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-ink/60">
                  {category && categoryIntro ? categoryIntro : t("stays.allDesc")}
                </p>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">
                {filtered.length} {filtered.length === 1 ? t("stays.countOne") : t("stays.countOther")}
              </p>
            </div>

            <div className="mt-8">
              <SearchBar category={params.category} />
            </div>

            {(category || params.location || lat !== null) && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {category && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-djerba/20 bg-white px-3 py-1.5 text-[11px] font-medium text-djerba">
                    {categoryTitle}
                    <Link
                      href={params.location ? "/stays?location=" + encodeURIComponent(params.location) : "/stays"}
                      aria-label={t("stays.clearFilter")}
                      className="text-djerba/50 hover:text-djerba"
                    >
                      <X size={12} />
                    </Link>
                  </span>
                )}
                {params.location && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-djerba/20 bg-white px-3 py-1.5 text-[11px] font-medium text-djerba">
                    {params.location}
                    <Link href="/stays" aria-label={t("stays.clearFilter")} className="text-djerba/50 hover:text-djerba">
                      <X size={12} />
                    </Link>
                  </span>
                )}
                {lat !== null && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-djerba/20 bg-white px-3 py-1.5 text-[11px] font-medium text-djerba">
                    {t("stays.within", { radius: radius ?? "" })}
                    <Link href="/stays" aria-label={t("stays.clearFilter")} className="text-djerba/50 hover:text-djerba">
                      <X size={12} />
                    </Link>
                  </span>
                )}
                <Link
                  href="/stays"
                  className="ml-1 text-[11px] font-medium text-ink/45 underline-offset-4 hover:underline"
                >
                  {t("stays.clearAll")}
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="container-page pt-12">
          <Reveal>
            <PropertyGrid properties={filtered} suggestions={knownPlaces} />
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
