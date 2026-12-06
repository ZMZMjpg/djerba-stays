import {
  collection,
  doc,
  getDocs,
  updateDoc,
  orderBy,
  query,
} from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";
import { withMillis } from "./firestore-normalize";
import type { Inquiry, InquiryStatus } from "./types";

const INQUIRIES_COLLECTION = "inquiries";

export async function getAllInquiries(): Promise<Inquiry[]> {
  if (isPlaceholderFirebase) return [];
  try {
    const q = query(
      collection(db, INQUIRIES_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => withMillis({ id: d.id, ...d.data() }) as unknown as Inquiry);
  } catch (error) {
    console.error("[inquiries] Could not read inquiries:", error);
    return [];
  }
}

export async function setInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<void> {
  const ref = doc(db, INQUIRIES_COLLECTION, id);
  await updateDoc(ref, { status });
}
