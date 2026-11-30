import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyPassword } from "./password";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySessionToken } from "./session";

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** À appeler au début de chaque Server Action et page protégée (défense en profondeur). */
export async function requireAuth(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/login");
}

export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const expectedEmail = process.env.AUTH_EMAIL?.trim().toLowerCase();
  const hash = process.env.AUTH_PASSWORD_HASH;
  if (!expectedEmail || !hash) {
    throw new Error("AUTH_EMAIL et AUTH_PASSWORD_HASH doivent être définis.");
  }
  // on vérifie toujours le mot de passe pour un temps de réponse constant
  const passwordOk = await verifyPassword(password, hash);
  return passwordOk && email.trim().toLowerCase() === expectedEmail;
}

export async function startSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// --- Limitation des tentatives de connexion (mémoire du processus) ---
const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

export function isLocked(key: string): boolean {
  const a = attempts.get(key);
  return !!a && a.count >= MAX_ATTEMPTS && a.until > Date.now();
}

export function registerFailure(key: string): void {
  const a = attempts.get(key);
  const now = Date.now();
  if (!a || a.until < now) attempts.set(key, { count: 1, until: now + LOCK_MS });
  else a.count += 1;
}

export function clearFailures(key: string): void {
  attempts.delete(key);
}
