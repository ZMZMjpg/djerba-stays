import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";
import type { Lang } from "./i18n";
import type { HomepagePromoCard, Property, StayCategory } from "./types";
import { safeHref } from "./validation";

export const STAY_CATEGORIES_COLLECTION = "stayCategories";

/**
 * Categories are editable from Admin → Categories. Until the owner saves their
 * own list, these six starter categories are used so the homepage and filters
 * keep working exactly as before.
 */
export const defaultStayCategories: StayCategory[] = [
  {
    id: "",
    slug: "pool",
    label: "Private pools",
    labelFr: "Piscines privées",
    note: "Cool water, quiet gardens",
    noteFr: "Eau fraîche, jardins calmes",
    description: "Villas and houses with a pool of their own. No sharing, no schedule.",
    descriptionFr: "Villas et maisons avec leur propre piscine. Sans partage, sans horaire.",
    image: "",
    order: 0,
    hidden: false,
  },
  {
    id: "",
    slug: "beach-nearby",
    label: "Near the beach",
    labelFr: "Près de la plage",
    note: "Minutes from the sand",
    noteFr: "À quelques minutes du sable",
    description: "Stays a short walk from the sea, for mornings that start in the water.",
    descriptionFr: "Des séjours à deux pas de la mer, pour des matins qui commencent dans l'eau.",
    image: "",
    order: 1,
    hidden: false,
  },
  {
    id: "",
    slug: "family",
    label: "Family stays",
    labelFr: "Séjours en famille",
    note: "Room to spread out",
    noteFr: "De l'espace pour tous",
    description: "Two bedrooms and up, with the space a family actually needs.",
    descriptionFr: "Deux chambres et plus, avec l'espace dont une famille a vraiment besoin.",
    image: "",
    order: 2,
    hidden: false,
  },
  {
    id: "",
    slug: "traditional",
    label: "Traditional homes",
    labelFr: "Maisons traditionnelles",
    note: "Whitewash and vaults",
    noteFr: "Blancs de chaux et voûtes",
    description: "Djerban architecture: thick walls, whitewash, and rooms that stay cool.",
    descriptionFr: "L'architecture de Djerba : murs épais, chaux blanche et pièces qui restent fraîches.",
    image: "",
    order: 3,
    hidden: false,
  },
  {
    id: "",
    slug: "villa",
    label: "Luxury villas",
    labelFr: "Villas de luxe",
    note: "Privacy, space, sunlight",
    noteFr: "Intimité, espace, lumière",
    description: "The full house, the terrace, and the long golden evenings.",
    descriptionFr: "La maison entière, la terrasse et les longues soirées dorées.",
    image: "",
    order: 4,
    hidden: false,
  },
  {
    id: "",
    slug: "affordable",
    label: "Affordable stays",
    labelFr: "Séjours abordables",
    note: "Simple, well kept",
    noteFr: "Simple, bien tenu",
    description: "Good, honest places to sleep for a little less.",
    descriptionFr: "De bonnes adresses honnêtes pour dormir pour un peu moins.",
    image: "",
    order: 5,
    hidden: false,
  },
];

/** Nightly price, in TND, at or below which a stay counts as affordable. */
export const AFFORDABLE_PRICE_CEILING = 250;

/**
 * Built-in matching for the starter categories. Used only for houses that have
 * no categories assigned yet, so existing listings keep showing up.
 */
const legacyMatchers: Record<string, (property: Property) => boolean> = {
  pool: (property) => property.amenities?.includes("pool") === true,
  "beach-nearby": (property) => property.amenities?.includes("beach-nearby") === true,
  family: (property) => property.bedrooms >= 2,
  traditional: (property) => property.propertyType === "traditional",
  villa: (property) => property.propertyType === "villa",
  affordable: (property) => property.price > 0 && property.price <= AFFORDABLE_PRICE_CEILING,
};

/**
 * Older promo cards stored a plain filter link. Cards with no category set are
 * mapped from that link, so an existing card keeps working after this change.
 */
const legacyPromoLinks: Record<string, string> = {
  "/stays?pool=yes": "pool",
  "/stays?beach=yes": "beach-nearby",
  "/stays?bedrooms=2": "family",
};

/** The list every category card opens. */
export function categoryHref(slug: string): string {
  return "/stays?category=" + encodeURIComponent(slug);
}

/**
 * The category for a slug. The six starter categories keep working when the
 * owner has saved only a few of their own, so an old card link still opens the
 * right list instead of an empty page.
 */
export function findCategory(
  categories: StayCategory[],
  slug: string
): StayCategory | undefined {
  const clean = (slug || "").trim();
  if (!clean) return undefined;
  return (
    categories.find((entry) => entry.slug === clean) ??
    defaultStayCategories.find((entry) => entry.slug === clean)
  );
}

/**
 * Where a homepage card should go. A chosen category wins, so the card always
 * opens the stays in that category. A plain link is used when no category fits.
 */
export function promoCardHref(
  card: HomepagePromoCard,
  categories: StayCategory[]
): string {
  const chosen = (card.category ?? "").trim();
  if (findCategory(categories, chosen)) return categoryHref(chosen);

  const href = (card.linkHref ?? "").trim();
  const legacy = legacyPromoLinks[href];
  if (legacy) return categoryHref(legacy);

  // A card titled like a category ("Near the beach") opens that category when
  // it points at the whole list or at no page yet.
  if (href === "" || href === "/stays") {
    const title = (card.title ?? "").trim().toLowerCase();
    const pool = [...categories, ...defaultStayCategories];
    const matching = pool.find(
      (entry) => title.length > 0 && categoryLabel(entry, "en").toLowerCase() === title
    );
    if (matching) return categoryHref(matching.slug);
  }

  return safeHref(href, "/stays");
}

export function propertyInCategory(property: Property, slug: string): boolean {
  const assigned = Array.isArray(property.categories) ? property.categories : [];
  if (assigned.length > 0) return assigned.includes(slug);
  const legacy = legacyMatchers[slug];
  return legacy ? legacy(property) : false;
}

export function categoryLabel(category: StayCategory, lang: Lang): string {
  const value = lang === "fr" ? category.labelFr : category.label;
  return (value || category.label || category.slug).trim();
}

export function categoryNote(category: StayCategory, lang: Lang): string {
  return (lang === "fr" ? category.noteFr || category.note : category.note).trim();
}

export function categoryDescription(category: StayCategory, lang: Lang): string {
  return (lang === "fr" ? category.descriptionFr || category.description : category.description).trim();
}

/** Unique, URL-safe slug for a new category. */
export function categorySlug(label: string, taken: string[]): string {
  const base =
    label
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || "category";

  if (!taken.includes(base)) return base;
  let index = 2;
  while (taken.includes(base + "-" + index)) index += 1;
  return base + "-" + index;
}

function sortCategories(list: StayCategory[]): StayCategory[] {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.label.localeCompare(b.label));
}

function fromDoc(id: string, data: Record<string, unknown>): StayCategory {
  return {
    id,
    slug: typeof data.slug === "string" ? data.slug : id,
    label: typeof data.label === "string" ? data.label : "",
    labelFr: typeof data.labelFr === "string" ? data.labelFr : "",
    note: typeof data.note === "string" ? data.note : "",
    noteFr: typeof data.noteFr === "string" ? data.noteFr : "",
    description: typeof data.description === "string" ? data.description : "",
    descriptionFr: typeof data.descriptionFr === "string" ? data.descriptionFr : "",
    image: typeof data.image === "string" ? data.image : "",
    order: typeof data.order === "number" ? data.order : 0,
    hidden: data.hidden === true,
  };
}

/** Categories used by the public site. Falls back to the starters when empty. */
export async function getPublicCategories(): Promise<StayCategory[]> {
  if (isPlaceholderFirebase) return defaultStayCategories;

  try {
    const snapshot = await getDocs(collection(db, STAY_CATEGORIES_COLLECTION));
    if (snapshot.empty) return defaultStayCategories;
    return sortCategories(
      snapshot.docs.map((entry) => fromDoc(entry.id, entry.data() as Record<string, unknown>))
    );
  } catch (error) {
    console.error("[categories] Could not read categories:", error);
    return defaultStayCategories;
  }
}

/** Categories for the admin, including hidden ones. Empty means "not saved yet". */
export async function getAllStayCategoriesForAdmin(): Promise<StayCategory[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const snapshot = await getDocs(collection(db, STAY_CATEGORIES_COLLECTION));
    return sortCategories(
      snapshot.docs.map((entry) => fromDoc(entry.id, entry.data() as Record<string, unknown>))
    );
  } catch (error) {
    console.error("[categories] Could not read categories:", error);
    return [];
  }
}

export type StayCategoryInput = Omit<StayCategory, "id">;

export async function createStayCategory(input: StayCategoryInput): Promise<string> {
  const ref = await addDoc(collection(db, STAY_CATEGORIES_COLLECTION), input);
  return ref.id;
}

export async function updateStayCategory(id: string, input: Partial<StayCategoryInput>): Promise<void> {
  await updateDoc(doc(db, STAY_CATEGORIES_COLLECTION, id), input);
}

export async function deleteStayCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, STAY_CATEGORIES_COLLECTION, id));
}
