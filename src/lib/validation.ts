/**
 * Shared input rules for the public site and the admin.
 *
 * These checks run in the browser so a visitor gets a clear message, and again
 * in `submitInquiry` so a modified page or a script can't bypass them.
 * Firestore rules independently restrict the shape of what may be written.
 */

export const LIMITS = {
  name: 80,
  phone: 32,
  email: 254,
  message: 2000,
  guests: 30,
  stayNights: 365,
  /** How far ahead a booking request may be made. */
  aheadDays: 730,
  password: 128,
} as const;

export type ValidationCode =
  | "name"
  | "phone"
  | "email"
  | "message"
  | "guests"
  | "datesRequired"
  | "datesInvalid"
  | "datePast"
  | "dateOrder"
  | "dateTooFar"
  | "dateBeforeAvailable"
  | "stayTooLong";

export class ValidationError extends Error {
  code: ValidationCode;

  constructor(code: ValidationCode) {
    super(code);
    this.name = "ValidationError";
    this.code = code;
  }
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Local calendar date as YYYY-MM-DD (matches what <input type="date"> produces). */
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // Catches 2026-02-31 and similar while staying timezone-independent.
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / 86_400_000);
}

/**
 * Booking window rules: no past dates, check-out after check-in, a sane
 * maximum stay and a maximum how far ahead you can book.
 */
export function validateStayRange(
  checkIn: string,
  checkOut: string,
  options: { earliest?: string } = {}
): ValidationCode | null {
  if (!checkIn || !checkOut) return "datesRequired";
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return "datesInvalid";

  const today = todayIso();
  if (checkIn < today) return "datePast";
  if (options.earliest && checkIn < options.earliest) return "dateBeforeAvailable";
  if (checkOut <= checkIn) return "dateOrder";
  if (checkOut < today) return "datePast";
  if (checkIn > addDaysIso(today, LIMITS.aheadDays)) return "dateTooFar";

  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return "dateOrder";
  if (nights > LIMITS.stayNights) return "stayTooLong";

  return null;
}

/** Trim, collapse runs of whitespace and cut to a maximum length. */
export function cleanText(value: string, max: number): string {
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= LIMITS.email;
}

/** Digits with optional +, spaces, dashes, dots and parentheses. */
export function isPhone(value: string): boolean {
  if (!/^\+?[\d\s().-]{6,}$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 6 && digits.length <= 15;
}

/**
 * Only same-site paths and http(s) links are allowed in owner-editable links,
 * so a saved value can never become a `javascript:` URL.
 */
export function safeHref(value: string, fallback = "/"): string {
  const href = (value || "").trim();
  if (!href) return fallback;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (/^https?:\/\//i.test(href)) return href;
  if (/^(mailto|tel):/i.test(href)) return href;
  return fallback;
}
