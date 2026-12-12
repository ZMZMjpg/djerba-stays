export type PropertyType = "villa" | "house" | "apartment" | "traditional" | "guesthouse";

export type PropertyStatus = "draft" | "published";

export type Amenity =
  | "pool"
  | "air-conditioning"
  | "wifi"
  | "parking"
  | "bbq"
  | "garden"
  | "kitchen"
  | "washing-machine"
  | "sea-view"
  | "beach-nearby";

export interface PropertyMedia {
  coverImage: string;
  images: string[];
  videos: string[];
}

export interface Property {
  id: string;
  name: string;
  slug: string;
  location: string;
  latitude?: number;
  longitude?: number;
  description: string;
  shortDescription: string;
  price: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  propertyType: PropertyType;
  amenities: Amenity[];
  media: PropertyMedia;
  featured: boolean;
  status: PropertyStatus;
  /** false hides the house from the public site; true keeps it visible. */
  available: boolean;
  /** true keeps the house visible but flags it as currently rented. */
  rented?: boolean;
  /** ISO date (YYYY-MM-DD) when a rented house becomes available again. */
  availableFrom?: string;
  /** Slugs of the homepage categories this house belongs to (one or more). */
  categories?: string[];
  createdAt: number;
  updatedAt: number;
}

export type InquiryStatus = "new" | "read" | "replied" | "archived";

export interface Inquiry {
  id: string;
  propertyId: string;
  propertyName: string;
  name: string;
  phone: string;
  email?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  status: InquiryStatus;
  createdAt: number;
}

export interface HomepagePromoCard {
  title: string;
  description: string;
  linkText: string;
  linkHref: string;
  /** Slug of the stay category this card opens. Empty means "use linkHref". */
  category?: string;
  image: string;
}

/**
 * A browsable stay category, editable from the admin.
 * Categories are stored in Firestore (`stayCategories`) and assigned to houses
 * through `Property.categories`.
 */
export interface StayCategory {
  id: string;
  slug: string;
  label: string;
  labelFr: string;
  note: string;
  noteFr: string;
  description: string;
  descriptionFr: string;
  /** Empty means the tile is shown as a text card instead of a photo tile. */
  image: string;
  order: number;
  /** true keeps the category and its houses, but hides the homepage tile. */
  hidden: boolean;
}

/** How large the homepage category tiles are drawn. */
export type CategoryTileShape = "large" | "compact";

/** Which homepage sections are shown. */
export interface HomepageSections {
  promoCards: boolean;
  categories: boolean;
  photoBanner: boolean;
  whyUs: boolean;
  closing: boolean;
}

/** Every block below the hero, in the order the admin chooses. */
export type HomepageSectionKey = keyof HomepageSections;

/**
 * Copy overrides. An empty string means "use the built-in translated copy",
 * so the English/French switch keeps working until the owner writes their own.
 */
export interface HomepageContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroNote: string;
  categoriesScript: string;
  categoriesTitle: string;
  whyScript: string;
  whyTitle: string;
  whySubtitle: string;
  closingScript: string;
  closingTitle: string;
  closingSubtitle: string;
  closingCta: string;
}

export interface HomepageSettings {
  /** Top-to-bottom order of the blocks below the hero. */
  sectionOrder: HomepageSectionKey[];
  categoriesShape: CategoryTileShape;
  promoCards: HomepagePromoCard[];
  bannerImages: string[];
  bannerHeadline: string;
  bannerSubtext: string;
  sections: HomepageSections;
  content: HomepageContent;
}

export interface ExploreCategory {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  coverImage: string;
  gallery: string[];
  order: number;
  published: boolean;
  createdAt: number;
  updatedAt: number;
}
