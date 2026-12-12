"use client";

import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";
import { clearDemoSession, demoLoginEnabled, demoUser, isDemoLogin, saveDemoSession } from "./demo-auth";

export async function signIn(email: string, password: string): Promise<User> {
  // Temporary demo access - local development only. See src/lib/demo-auth.ts.
  if (demoLoginEnabled && isDemoLogin(email, password)) {
    saveDemoSession();
    return demoUser();
  }

  if (!auth) {
    throw new Error("Firebase is not configured. Add the project keys to .env.local.");
  }

  // Drop any local demo session so the real Firebase user takes over.
  clearDemoSession();

  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function signOut(): Promise<void> {
  if (demoLoginEnabled) clearDemoSession();
  if (!auth) return;
  try {
    await firebaseSignOut(auth);
  } catch {
    // No Firebase session in demo mode.
  }
}

export function subscribeToAuthState(
  callback: (user: User | null) => void
): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
