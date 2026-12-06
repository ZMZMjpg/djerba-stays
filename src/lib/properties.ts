import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit as fsLimit,
} from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";
import { withMillis } from "./firestore-normalize";
import type { Property } from "./types";

const PROPERTIES_COLLECTION = "properties";

function isVisible(property: Property): boolean {
  return property.available !== false;
}

function logReadError(scope: string, error: unknown) {
  console.error("[properties] Could not read " + scope + ":", error);
}

export async function getPublishedProperties(): Promise<Property[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(
      collection(db, PROPERTIES_COLLECTION),
      where("status", "==", "published"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as Property)
      .filter(isVisible);
  } catch (error) {
    logReadError("published properties", error);
    return [];
  }
}

export async function getFeaturedProperties(count = 6): Promise<Property[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(
      collection(db, PROPERTIES_COLLECTION),
      where("status", "==", "published"),
      where("featured", "==", true),
      orderBy("createdAt", "desc"),
      fsLimit(count + 5)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as Property)
      .filter(isVisible)
      .slice(0, count);
  } catch (error) {
    logReadError("featured properties", error);
    return [];
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  if (isPlaceholderFirebase) return null;
  try {
    const q = query(
      collection(db, PROPERTIES_COLLECTION),
      where("slug", "==", slug),
      where("status", "==", "published"),
      fsLimit(1)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    const property = withMillis({ id: docSnap.id, ...docSnap.data() }) as unknown as Property;
    return isVisible(property) ? property : null;
  } catch (error) {
    logReadError("property " + slug, error);
    return null;
  }
}

export async function getAllPropertiesForAdmin(): Promise<Property[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(collection(db, PROPERTIES_COLLECTION), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as Property);
  } catch (error) {
    logReadError("all properties", error);
    return [];
  }
}

export async function getPropertyById(id: string): Promise<Property | null> {
  if (isPlaceholderFirebase) return null;
  try {
    const ref = doc(db, PROPERTIES_COLLECTION, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return withMillis({ id: snap.id, ...snap.data() }) as unknown as Property;
  } catch (error) {
    logReadError("property " + id, error);
    return null;
  }
}
