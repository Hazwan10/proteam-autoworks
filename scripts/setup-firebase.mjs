// Fills a Firebase project with the starting data and the demo staff login, and writes
// .env.netlify for import into Netlify. Safe to run again: existing data is left alone
// unless you add "-- --reset", which deletes EVERY booking and service first.
import { readFile, writeFile } from "node:fs/promises";
import { auth, db } from "../src/lib/firebase.ts";
import { STAFF_NAME } from "./seed-data.mjs";
import { clear, seed } from "./seed.mjs";

const { DEMO_STAFF_EMAIL: email, DEMO_STAFF_PASSWORD: password, FIREBASE_WEB_API_KEY: webKey } = process.env;
const emulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

async function writeNetlifyFile() {
  const { project_id, client_email, private_key } = JSON.parse(await readFile(process.env.GOOGLE_APPLICATION_CREDENTIALS, "utf8"));
  const account = Buffer.from(JSON.stringify({ project_id, client_email, private_key })).toString("base64");
  await writeFile(".env.netlify", [
    `FIREBASE_SERVICE_ACCOUNT=${account}`, `FIREBASE_WEB_API_KEY=${webKey}`,
    `DEMO_STAFF_EMAIL=${email}`, `DEMO_STAFF_PASSWORD=${password}`, "",
  ].join("\n"));
  console.log("Wrote .env.netlify. Import it in Netlify, and never share or upload it anywhere else.");
}

async function createStaff() {
  const user = await auth().getUserByEmail(email).catch((error) => {
    if (error.code === "auth/user-not-found") return auth().createUser({ email, password });
    throw error;
  });
  await auth().updateUser(user.uid, { password });
  await db().doc(`staff_profiles/${user.uid}`).set({ full_name: STAFF_NAME });
  console.log(`Staff login ready: ${email}`);
}

function explain(error) {
  if (error.code === "ENOENT") return "service-account.json was not found in this folder. See README.md, step 1.";
  if (error.code === "auth/configuration-not-found" || error.code === "auth/operation-not-allowed") {
    return "Turn on Email/Password in Firebase: Authentication > Sign-in method. Then run this again.";
  }
  if (error.code === 5 || error.message?.includes("Firestore API has not been used")) return "Create the database in Firebase: Firestore Database > Create database. Then run this again.";
  return error.stack;
}

try {
  if (!email || !password || !webKey) throw Object.assign(new Error(), { stack: "Fill in every value in .env.local first. See .env.example." });
  if (!emulator) await readFile(process.env.GOOGLE_APPLICATION_CREDENTIALS ?? "service-account.json");

  if (process.argv.includes("--reset")) {
    await clear(db());
    console.log("Deleted all bookings, services and settings.");
  }
  const existing = await db().collection("services").limit(1).get();
  if (existing.empty) {
    await seed(db());
    console.log("Saved 8 services, 8 time slots and 8 sample bookings.");
  } else {
    console.log("Services already exist, so the starting data was not added again.");
  }
  await createStaff();
  if (!emulator) await writeNetlifyFile();
} catch (error) {
  console.error(explain(error));
  process.exitCode = 1;
}
