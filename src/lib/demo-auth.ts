"use client";

/**
 * TEMPORARY demo login - remove before deploying with real security.
 *
 * This exists only so the admin can be previewed while Firebase auth is not
 * configured. To go back to Firebase-only auth, delete this file, remove the
 * demo checks in src/lib/auth.ts, AuthContext.tsx and the login page hint.
 */
import type { User } from "firebase/auth";

export const DEMO_EMAIL = "test@test.com";
export const DEMO_PASSWORD = "testtest";
export const DEMO_EVENT = "djerba-demo-auth";

/**
 * Demo credentials work in local development only. A production build
 * (Vercel) disables them unless NEXT_PUBLIC_DEMO_LOGIN=true is set on purpose.
 */
export const demoLoginEnabled =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_LOGIN === "true";

const STORAGE_KEY = "djerba-demo-session";

export function isDemoLogin(email: string, password: string): boolean {
  if (!demoLoginEnabled) return false;
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export function saveDemoSession(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: DEMO_EMAIL, at: Date.now() }));
    window.dispatchEvent(new Event(DEMO_EVENT));
  } catch {
    // Private mode or storage disabled - the session simply won't persist.
  }
}

export function hasDemoSession(): boolean {
  if (!demoLoginEnabled) return false;
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function clearDemoSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(DEMO_EVENT));
  } catch {
    // nothing to clear
  }
}

export function demoUser(): User {
  return {
    uid: "demo-admin",
    email: DEMO_EMAIL,
    displayName: "Demo admin",
    emailVerified: true,
    isAnonymous: false,
    providerData: [],
  } as unknown as User;
}
