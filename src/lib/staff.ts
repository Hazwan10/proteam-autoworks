import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { findStaff } from "./database.ts";
import { auth } from "./firebase.ts";

const COOKIE = "proteam_staff";
const SESSION_MS = 12 * 60 * 60 * 1000;

const WRONG_LOGIN = ["INVALID_LOGIN_CREDENTIALS", "EMAIL_NOT_FOUND", "INVALID_PASSWORD", "INVALID_EMAIL"];

/** Checks the password with Firebase, then keeps the session in a cookie that page scripts cannot read. */
export async function startSession(email: string, password: string): Promise<"ok" | "wrong" | "refused" | "not-staff"> {
  const key = process.env.FIREBASE_WEB_API_KEY;
  if (!key) throw new Error("FIREBASE_WEB_API_KEY is not set. See README.md.");
  const emulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const host = emulator ? `http://${emulator}/identitytoolkit.googleapis.com` : "https://identitytoolkit.googleapis.com";

  const response = await fetch(`${host}/v1/accounts:signInWithPassword?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) {
    const code = String(result.error?.message);
    if (WRONG_LOGIN.includes(code)) return "wrong";
    console.error(`Firebase login refused: ${code}`);
    return "refused";
  }
  if (!(await findStaff(result.localId))) return "not-staff";

  const session = await auth().createSessionCookie(result.idToken, { expiresIn: SESSION_MS });
  (await cookies()).set(COOKIE, session, {
    httpOnly: true, sameSite: "lax", path: "/admin", maxAge: SESSION_MS / 1000,
    secure: process.env.NODE_ENV === "production",
  });
  return "ok";
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** The signed-in staff member, or null. Deleting a staff_profiles record ends that person's access at once. */
export const currentStaff = cache(async () => {
  const session = (await cookies()).get(COOKIE)?.value;
  if (!session) return null;
  let id: string;
  try {
    id = (await auth().verifySessionCookie(session)).uid;
  } catch (error) {
    if (String((error as { code?: string }).code).startsWith("auth/")) return null;
    throw error;
  }
  return findStaff(id);
});

export async function requireStaff() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}
