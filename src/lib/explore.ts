import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";
import { withMillis } from "./firestore-normalize";
import type { ExploreCategory } from "./types";

const COLLECTION = "exploreCategories";

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function getPublishedCategories(): Promise<ExploreCategory[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(collection(db, COLLECTION), where("published", "==", true), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as ExploreCategory);
  } catch (error) {
    console.error("[explore] Could not read categories:", error);
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<ExploreCategory | null> {
  if (isPlaceholderFirebase) return null;
  try {
    const q = query(collection(db, COLLECTION), where("slug", "==", slug), where("published", "==", true));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return withMillis({ id: docSnap.id, ...docSnap.data() }) as unknown as ExploreCategory;
  } catch (error) {
    console.error("[explore] Could not read category " + slug + ":", error);
    return null;
  }
}

export async function getAllCategoriesForAdmin(): Promise<ExploreCategory[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(collection(db, COLLECTION), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as ExploreCategory);
  } catch (error) {
    console.error("[explore] Could not read all categories:", error);
    return [];
  }
}

export async function getCategoryById(id: string): Promise<ExploreCategory | null> {
  if (isPlaceholderFirebase) return null;
  try {
    const ref = doc(db, COLLECTION, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return withMillis({ id: snap.id, ...snap.data() }) as unknown as ExploreCategory;
  } catch (error) {
    console.error("[explore] Could not read category " + id + ":", error);
    return null;
  }
}

export type NewCategoryInput = Omit<ExploreCategory, "id" | "slug" | "createdAt" | "updatedAt"> & { slugSource: string };

export async function createCategory(input: NewCategoryInput): Promise<string> {
  const { slugSource, ...rest } = input;
  const ref = await addDoc(collection(db, COLLECTION), {
    ...rest,
    slug: slugify(slugSource),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCategory(id: string, input: Partial<NewCategoryInput>): Promise<void> {
  const { slugSource, ...rest } = input;
  const ref = doc(db, COLLECTION, id);
  await updateDoc(ref, {
    ...rest,
    ...(slugSource ? { slug: slugify(slugSource) } : {}),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await deleteDoc(ref);
}