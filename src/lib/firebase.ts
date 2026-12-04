import "server-only";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { initializeFirestore, type Firestore } from "firebase-admin/firestore";

// Only the server holds the service account. Firestore rules refuse every browser.
function credential() {
  const saved = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!saved) return applicationDefault();
  // Accepts the JSON itself, or the base64 copy that "npm run firebase:setup" writes.
  return cert(JSON.parse(saved.startsWith("{") ? saved : Buffer.from(saved, "base64").toString("utf8")));
}

function app() {
  const [existing] = getApps();
  if (existing) return existing;
  if (process.env.FIRESTORE_EMULATOR_HOST) return initializeApp({ projectId: process.env.GCLOUD_PROJECT });
  if (!process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is not set. See README.md.");
  }
  return initializeApp({ credential: credential() });
}

let firestore: Firestore | undefined;

export function db() {
  // REST starts faster than gRPC in a serverless function. The emulator only trusts gRPC.
  firestore ??= initializeFirestore(app(), { preferRest: !process.env.FIRESTORE_EMULATOR_HOST });
  return firestore;
}

export function auth() {
  return getAuth(app());
}
