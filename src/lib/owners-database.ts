import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";

/**
 * Internal owner/house database.
 *
 * This is deliberately separate from the public `properties` collection: nothing
 * here is published, imported or read by the public site. Only the admin
 * dashboard uses these two collections.
 */
export const OWNERS_COLLECTION = "owners";
export const HOUSES_DATABASE_COLLECTION = "houses_database";

export type InternalPropertyType = "S+0" | "S+1" | "S+2" | "S+3" | "Villa" | "Other";

export const internalPropertyTypes: InternalPropertyType[] = [
  "S+0",
  "S+1",
  "S+2",
  "S+3",
  "Villa",
  "Other",
];

export interface OwnerRecord {
  id: string;
  /** Readable id shown in the admin, for example OWN-001. */
  code: string;
  owner_name: string;
  phone: string;
  notes: string;
  created_at: number;
  updated_at: number;
}

export interface HouseRecord {
  id: string;
  /** Readable id shown in the admin, for example HOU-001. */
  code: string;
  /** Document id of the owner in the `owners` collection. */
  owner_id: string;
  house_name: string;
  maps_link: string;
  has_pool: boolean;
  near_beach: boolean;
  property_type: InternalPropertyType;
  bathrooms: number;
  max_guests: number;
  /** Null when the owner has not set a price. */
  nightly_price: number | null;
  notes: string;
  created_at: number;
  updated_at: number;
}

export type OwnerInput = Pick<OwnerRecord, "owner_name" | "phone" | "notes">;
export type HouseInput = Pick<
  HouseRecord,
  | "owner_id"
  | "house_name"
  | "maps_link"
  | "has_pool"
  | "near_beach"
  | "property_type"
  | "bathrooms"
  | "max_guests"
  | "nightly_price"
  | "notes"
>;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function bool(value: unknown): boolean {
  return value === true;
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return 0;
  return Math.min(Math.floor(value), 999);
}

function price(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

function stamp(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function propertyType(value: unknown): InternalPropertyType {
  return internalPropertyTypes.includes(value as InternalPropertyType)
    ? (value as InternalPropertyType)
    : "Other";
}

/** OWN-001 / HOU-001 style codes, one up from the highest code in use. */
export function nextCode(prefix: "OWN" | "HOU", taken: string[]): string {
  let highest = 0;
  for (const code of taken) {
    const match = /^[A-Za-z]+-(\d+)$/.exec(code || "");
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  const next = highest + 1;
  return prefix + "-" + String(next).padStart(3, "0");
}

function ownerFromDoc(id: string, data: Record<string, unknown>): OwnerRecord {
  return {
    id,
    code: text(data.code, 20),
    owner_name: text(data.owner_name, 120),
    phone: text(data.phone, 32),
    notes: text(data.notes, 1000),
    created_at: stamp(data.created_at),
    updated_at: stamp(data.updated_at),
  };
}

function houseFromDoc(id: string, data: Record<string, unknown>): HouseRecord {
  return {
    id,
    code: text(data.code, 20),
    owner_id: text(data.owner_id, 128),
    house_name: text(data.house_name, 120),
    maps_link: text(data.maps_link, 500),
    has_pool: bool(data.has_pool),
    near_beach: bool(data.near_beach),
    property_type: propertyType(data.property_type),
    bathrooms: count(data.bathrooms),
    max_guests: count(data.max_guests),
    nightly_price: price(data.nightly_price),
    notes: text(data.notes, 1000),
    created_at: stamp(data.created_at),
    updated_at: stamp(data.updated_at),
  };
}

function byCode(a: { code: string; house_name?: string; owner_name?: string }, b: typeof a) {
  return a.code.localeCompare(b.code, undefined, { numeric: true });
}

/**
 * Reads both collections. Throws on failure so the admin sees a real error
 * instead of an empty table that looks like lost data.
 */
export async function loadOwnersDatabase(): Promise<{
  owners: OwnerRecord[];
  houses: HouseRecord[];
}> {
  if (isPlaceholderFirebase) {
    return { owners: [], houses: [] };
  }

  const [ownerSnapshot, houseSnapshot] = await Promise.all([
    getDocs(collection(db, OWNERS_COLLECTION)),
    getDocs(collection(db, HOUSES_DATABASE_COLLECTION)),
  ]);

  return {
    owners: ownerSnapshot.docs
      .map((entry) => ownerFromDoc(entry.id, entry.data() as Record<string, unknown>))
      .sort(byCode),
    houses: houseSnapshot.docs
      .map((entry) => houseFromDoc(entry.id, entry.data() as Record<string, unknown>))
      .sort(byCode),
  };
}

export async function createOwner(
  input: OwnerInput,
  existingCodes: string[] = []
): Promise<OwnerRecord> {
  const now = Date.now();
  const payload = {
    code: nextCode("OWN", existingCodes),
    owner_name: input.owner_name.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 32),
    notes: input.notes.trim().slice(0, 1000),
    created_at: now,
    updated_at: now,
  };
  const ref = await addDoc(collection(db, OWNERS_COLLECTION), payload);
  return { id: ref.id, ...payload };
}

export async function updateOwner(id: string, input: OwnerInput): Promise<void> {
  await updateDoc(doc(db, OWNERS_COLLECTION, id), {
    owner_name: input.owner_name.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 32),
    notes: input.notes.trim().slice(0, 1000),
    updated_at: Date.now(),
  });
}

export async function deleteOwner(id: string): Promise<void> {
  await deleteDoc(doc(db, OWNERS_COLLECTION, id));
}

export async function createHouse(
  input: HouseInput,
  existingCodes: string[] = []
): Promise<HouseRecord> {
  const now = Date.now();
  const payload = {
    code: nextCode("HOU", existingCodes),
    owner_id: input.owner_id,
    house_name: input.house_name.trim().slice(0, 120),
    maps_link: input.maps_link.trim().slice(0, 500),
    has_pool: input.has_pool,
    near_beach: input.near_beach,
    property_type: input.property_type,
    bathrooms: count(input.bathrooms),
    max_guests: count(input.max_guests),
    nightly_price: price(input.nightly_price),
    notes: input.notes.trim().slice(0, 1000),
    created_at: now,
    updated_at: now,
  };
  const ref = await addDoc(collection(db, HOUSES_DATABASE_COLLECTION), payload);
  return { id: ref.id, ...payload };
}

export async function updateHouse(id: string, input: HouseInput): Promise<void> {
  await updateDoc(doc(db, HOUSES_DATABASE_COLLECTION, id), {
    owner_id: input.owner_id,
    house_name: input.house_name.trim().slice(0, 120),
    maps_link: input.maps_link.trim().slice(0, 500),
    has_pool: input.has_pool,
    near_beach: input.near_beach,
    property_type: input.property_type,
    bathrooms: count(input.bathrooms),
    max_guests: count(input.max_guests),
    nightly_price: price(input.nightly_price),
    notes: input.notes.trim().slice(0, 1000),
    updated_at: Date.now(),
  });
}

export async function deleteHouse(id: string): Promise<void> {
  await deleteDoc(doc(db, HOUSES_DATABASE_COLLECTION, id));
}
