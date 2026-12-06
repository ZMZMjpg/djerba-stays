import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";

/**
 * Every hard-coded image on the public site lives here.
 * Keys are stored in Firestore under settings/siteImages so the admin can
 * replace any of them without touching code.
 */
export interface SiteImageSlot {
  key: string;
  label: string;
  helper: string;
  fallback: string;
}

export interface SiteImageGroup {
  group: string;
  slots: SiteImageSlot[];
}

export const siteImageGroups: SiteImageGroup[] = [
  {
    group: "Homepage",
    slots: [
      {
        key: "hero",
        label: "Hero photograph",
        helper: "The large image behind “Find your place in the sun.”",
        fallback: "/hero.jpg",
      },
      {
        key: "closing",
        label: "Closing band",
        helper: "The image behind “Long lunches. Warm nights.”",
        fallback: "/photo2.jpg",
      },
    ],
  },
  {
    group: "Category tiles",
    slots: [
      { key: "category-pool", label: "Private pools", helper: "Homepage category tile.", fallback: "" },
      { key: "category-beach-nearby", label: "Near the beach", helper: "Homepage category tile.", fallback: "" },
      { key: "category-family", label: "Family stays", helper: "Homepage category tile.", fallback: "" },
      { key: "category-traditional", label: "Traditional homes", helper: "Homepage category tile.", fallback: "" },
      { key: "category-villa", label: "Luxury villas", helper: "Homepage category tile.", fallback: "" },
      { key: "category-affordable", label: "Affordable stays", helper: "Homepage category tile.", fallback: "" },
    ],
  },
  {
    group: "Pages",
    slots: [
      {
        key: "about",
        label: "About page photo",
        helper: "Portrait photo beside the About text.",
        fallback: "/hero.jpg",
      },
    ],
  },
];

export type SiteImages = Record<string, string>;

export const siteImageFallbacks: SiteImages = siteImageGroups.reduce<SiteImages>((acc, group) => {
  group.slots.forEach((slot) => {
    acc[slot.key] = slot.fallback;
  });
  return acc;
}, {});

const SETTINGS_DOC = "siteImages";

export function mergeSiteImages(stored?: SiteImages | null): SiteImages {
  return { ...siteImageFallbacks, ...(stored ?? {}) };
}

async function readLocalImages(): Promise<SiteImages> {
  try {
    const response = await fetch("/api/content", { cache: "no-store" });
    if (!response.ok) return siteImageFallbacks;
    const data = (await response.json()) as { siteImages?: SiteImages };
    return mergeSiteImages(data.siteImages);
  } catch {
    return siteImageFallbacks;
  }
}

export async function getSiteImages(): Promise<SiteImages> {
  if (isPlaceholderFirebase) {
    if (typeof window === "undefined") return siteImageFallbacks;
    return readLocalImages();
  }

  try {
    const snap = await getDoc(doc(db, "settings", SETTINGS_DOC));
    return mergeSiteImages((snap.exists() ? (snap.data() as SiteImages) : {}) ?? {});
  } catch {
    return siteImageFallbacks;
  }
}

export async function updateSiteImages(images: SiteImages): Promise<void> {
  if (isPlaceholderFirebase) {
    const response = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "siteImages", value: images }),
    });
    if (!response.ok) throw new Error("Could not save the site images.");
    return;
  }

  await setDoc(doc(db, "settings", SETTINGS_DOC), images, { merge: true });
}

export function imageUrl(images: SiteImages, key: string): string {
  return images[key] || siteImageFallbacks[key] || "";
}
