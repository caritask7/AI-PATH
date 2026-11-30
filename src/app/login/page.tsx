import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-lg shadow-accent/30">
            <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
              <path d="M9 22 L16 9 L23 22" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h1 className="text-xl font-semibold tracking-tight">AI PATH</h1>
          <p className="mt-1 text-sm text-muted">Learn. Build. Practice. Master.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
