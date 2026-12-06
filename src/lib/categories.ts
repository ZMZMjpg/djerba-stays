import type { Property } from "./types";

/**
 * The six browsable categories shown on the homepage.
 *
 * Labels, notes and descriptions live in the translation dictionary under
 * `cat.<slug>.*`; the tile images live in the admin-editable site images
 * under `category-<slug>`.
 */
export interface StayCategory {
  slug: string;
  match: (property: Property) => boolean;
}

/** Nightly price, in TND, at or below which a stay counts as affordable. */
export const AFFORDABLE_PRICE_CEILING = 250;

export const stayCategories: StayCategory[] = [
  { slug: "pool", match: (property) => property.amenities?.includes("pool") === true },
  { slug: "beach-nearby", match: (property) => property.amenities?.includes("beach-nearby") === true },
  { slug: "family", match: (property) => property.bedrooms >= 2 },
  { slug: "traditional", match: (property) => property.propertyType === "traditional" },
  { slug: "villa", match: (property) => property.propertyType === "villa" },
  {
    slug: "affordable",
    match: (property) => property.price > 0 && property.price <= AFFORDABLE_PRICE_CEILING,
  },
];

export function getStayCategory(slug: string | undefined | null): StayCategory | undefined {
  if (!slug) return undefined;
  return stayCategories.find((category) => category.slug === slug);
}
