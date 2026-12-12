import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";
import type {
  HomepageContent,
  HomepageSectionKey,
  HomepageSections,
  HomepageSettings,
} from "./types";

export const defaultSections: HomepageSections = {
  promoCards: true,
  categories: true,
  photoBanner: true,
  whyUs: true,
  closing: true,
};

/** The order used until the owner rearranges the homepage in the admin. */
export const defaultSectionOrder: HomepageSectionKey[] = [
  "promoCards",
  "categories",
  "photoBanner",
  "whyUs",
  "closing",
];

/** Keeps only known sections, removes duplicates, and appends anything newly added. */
function mergeSectionOrder(value: unknown): HomepageSectionKey[] {
  const stored = Array.isArray(value)
    ? value.filter(
        (key): key is HomepageSectionKey =>
          typeof key === "string" && (defaultSectionOrder as string[]).includes(key)
      )
    : [];
  const unique = Array.from(new Set(stored));
  return [...unique, ...defaultSectionOrder.filter((key) => !unique.includes(key))];
}

/**
 * Empty strings mean "use the built-in translated copy", so the EN/FR switch
 * keeps working until the owner writes their own wording.
 */
export const defaultContent: HomepageContent = {
  heroEyebrow: "",
  heroTitle: "",
  heroSubtitle: "",
  heroNote: "",
  categoriesScript: "",
  categoriesTitle: "",
  whyScript: "",
  whyTitle: "",
  whySubtitle: "",
  closingScript: "",
  closingTitle: "",
  closingSubtitle: "",
  closingCta: "",
};

export const defaultSettings: HomepageSettings = {
  sectionOrder: defaultSectionOrder,
  categoriesShape: "compact",
  promoCards: [
    {
      title: "Villas with a pool",
      description: "Private pools, quiet gardens, and full villas for families or groups.",
      linkText: "Browse pool villas",
      linkHref: "/stays?pool=yes",
      image: "/photo2.jpg",
    },
    {
      title: "Family stays",
      description: "Spacious houses with room to spread out, from S+2 and up.",
      linkText: "Find family stays",
      linkHref: "/stays?bedrooms=2",
      image: "/photo2.jpg",
    },
    {
      title: "Near the beach",
      description: "Wake up minutes from the sand and a short walk to the sea.",
      linkText: "See beachside stays",
      linkHref: "/stays?beach=yes",
      image: "/photo2.jpg",
    },
  ],
  bannerImages: ["/photo2.jpg"],
  bannerHeadline: "Somewhere in Djerba",
  bannerSubtext: "A closer look at island life, one photo at a time.",
  sections: defaultSections,
  content: defaultContent,
};

type StoredSettings = Partial<HomepageSettings> & { bannerImage?: string };

export function mergeHomepageSettings(data?: StoredSettings | null): HomepageSettings {
  if (!data || typeof data !== "object") return defaultSettings;

  let bannerImages = data.bannerImages;
  if (!Array.isArray(bannerImages) || bannerImages.length === 0) {
    bannerImages = data.bannerImage ? [data.bannerImage] : defaultSettings.bannerImages;
  }

  return {
    sectionOrder: mergeSectionOrder((data as { sectionOrder?: unknown }).sectionOrder),
    categoriesShape: data.categoriesShape === "large" ? "large" : "compact",
    promoCards:
      Array.isArray(data.promoCards) && data.promoCards.length
        ? data.promoCards
        : defaultSettings.promoCards,
    bannerImages,
    bannerHeadline: data.bannerHeadline || defaultSettings.bannerHeadline,
    bannerSubtext: data.bannerSubtext || defaultSettings.bannerSubtext,
    sections: { ...defaultSections, ...(data.sections ?? {}) },
    content: { ...defaultContent, ...(data.content ?? {}) },
  };
}

async function readLocalSettings(): Promise<HomepageSettings> {
  try {
    const response = await fetch("/api/content", { cache: "no-store" });
    if (!response.ok) return defaultSettings;
    const data = (await response.json()) as { homepage?: StoredSettings };
    return mergeHomepageSettings(data.homepage);
  } catch {
    return defaultSettings;
  }
}

export async function getHomepageSettings(): Promise<HomepageSettings> {
  if (isPlaceholderFirebase) {
    // The local store is only reachable from the browser; server pages use
    // getHomepageSettingsForPage() instead.
    if (typeof window === "undefined") return defaultSettings;
    return readLocalSettings();
  }

  try {
    const ref = doc(db, "settings", "homepage");
    const snap = await getDoc(ref);
    if (!snap.exists()) return defaultSettings;
    return mergeHomepageSettings(snap.data() as StoredSettings);
  } catch {
    return defaultSettings;
  }
}

export async function updateHomepageSettings(settings: HomepageSettings): Promise<void> {
  if (isPlaceholderFirebase) {
    const response = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "homepage", value: settings }),
    });
    if (!response.ok) throw new Error("Could not save the homepage settings.");
    return;
  }

  const ref = doc(db, "settings", "homepage");
  await setDoc(ref, settings);
}
