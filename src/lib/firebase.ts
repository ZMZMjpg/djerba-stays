import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, initializeFirestore, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseApp(): FirebaseApp {
  if (getApps().length) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
}

const app = getFirebaseApp();

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    ignoreUndefinedProperties: true,
  });
} catch {
  firestoreInstance = getFirestore(app);
}

/**
 * True while the app is running against the placeholder project used for local
 * previews. Firestore cannot resolve against it, so data helpers return empty
 * defaults instead of leaving pages stuck on loading states.
 */
export const isPlaceholderFirebase =
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey === "demo-key" ||
  (firebaseConfig.projectId ?? "").startsWith("demo-");

export const db: Firestore = firestoreInstance;

// Skip Auth entirely while the project config is missing/placeholder, otherwise
// getAuth() throws "auth/invalid-api-key" during server rendering.
export const auth: Auth | null = isPlaceholderFirebase ? null : getAuth(app);
export const storage: FirebaseStorage = getStorage(app);
export default app;