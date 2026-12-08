import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import {
  LIMITS,
  ValidationError,
  cleanText,
  isEmail,
  isPhone,
  validateStayRange,
} from "./validation";

export interface InquiryInput {
  propertyId: string;
  propertyName: string;
  name: string;
  phone: string;
  email?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  /** When the stay is a specific house, its capacity and next free date. */
  maxGuests?: number;
  earliestCheckIn?: string;
}

/**
 * Validate and normalise an inquiry before it reaches Firestore.
 * Throws a ValidationError whose `code` maps to an `inquiry.err.*` message.
 */
export function validateInquiry(input: InquiryInput) {
  const name = cleanText(input.name, LIMITS.name);
  if (name.length < 2) throw new ValidationError("name");

  const phone = cleanText(input.phone, LIMITS.phone);
  if (!isPhone(phone)) throw new ValidationError("phone");

  const email = cleanText(input.email ?? "", LIMITS.email);
  if (email && !isEmail(email)) throw new ValidationError("email");

  const isStay = input.propertyId !== "general";
  const checkIn = input.checkIn.trim();
  const checkOut = input.checkOut.trim();

  if (isStay) {
    const dateError = validateStayRange(checkIn, checkOut, {
      earliest: input.earliestCheckIn || undefined,
    });
    if (dateError) throw new ValidationError(dateError);
  } else if (checkIn || checkOut) {
    const dateError = validateStayRange(checkIn, checkOut);
    if (dateError) throw new ValidationError(dateError);
  }

  const guests = Math.trunc(Number(input.guests) || 0);
  if (isStay) {
    if (guests < 1) throw new ValidationError("guests");
    if (input.maxGuests && guests > input.maxGuests) throw new ValidationError("guests");
    if (guests > LIMITS.guests) throw new ValidationError("guests");
  } else if (guests < 0 || guests > LIMITS.guests) {
    throw new ValidationError("guests");
  }

  const message = cleanText(input.message, LIMITS.message);
  if (!isStay && message.length < 5) throw new ValidationError("message");

  return {
    propertyId: cleanText(input.propertyId, 128),
    propertyName: cleanText(input.propertyName, 120),
    name,
    phone,
    email,
    checkIn: isStay ? checkIn : "",
    checkOut: isStay ? checkOut : "",
    guests,
    message,
  };
}

export async function submitInquiry(input: InquiryInput): Promise<void> {
  const data = validateInquiry(input);
  const inquiriesRef = collection(db, "inquiries");

  await addDoc(inquiriesRef, {
    ...data,
    status: "new",
    createdAt: serverTimestamp(),
  });
}
