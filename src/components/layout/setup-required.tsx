export function SetupRequired() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-md rounded-xl border border-border bg-surface p-6">
        <h1 className="text-lg font-semibold">Base de données non initialisée</h1>
        <p className="mt-2 text-sm text-muted">
          Le programme AI PATH n&apos;est pas encore chargé. Lance la commande suivante puis recharge la page :
        </p>
        <pre className="mt-4 rounded-lg bg-bg-subtle p-3 font-mono text-[13px] text-accent-text">npm run db:setup</pre>
      </div>
    </main>
  );
}
