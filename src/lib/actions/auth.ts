"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, clearFailures, endSession, isLocked, registerFailure, startSession } from "@/lib/auth";
import { str, type ActionState } from "./common";

export async function login(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const h = await headers();
  const key = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isLocked(key)) {
    return { ok: false, error: "Trop de tentatives. Réessaie dans 15 minutes." };
  }
  const email = str(fd, "email");
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  if (!email || !password) return { ok: false, error: "Email et mot de passe requis." };
  let ok = false;
  try {
    ok = await checkCredentials(email, password);
  } catch {
    return { ok: false, error: "Authentification non configurée (voir .env.example)." };
  }
  if (!ok) {
    registerFailure(key);
    return { ok: false, error: "Identifiants incorrects." };
  }
  clearFailures(key);
  await startSession();
  redirect("/");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/login");
}
