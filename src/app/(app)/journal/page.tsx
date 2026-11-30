import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { JOURNAL_FIELDS } from "@/lib/labels";
import { getJournalEntries } from "@/lib/data/queries";
import { formatDateLong } from "@/lib/calendar";
import { capitalize, plural } from "@/lib/utils";

export const metadata = { title: "Journal" };

export default async function JournalPage(props: PageProps<"/journal">) {
  const sp = await props.searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().toLowerCase();
  const all = await getJournalEntries();
  const entries = q
    ? all.filter((e) => JOURNAL_FIELDS.some((f) => e[f.name].toLowerCase().includes(q)))
    : all;

  return (
    <div>
      <PageHeader
        title="Mon journal d'apprentissage"
        description={plural(all.length, "entrée")}
        actions={
          <ButtonLink href="/journal/new">
            <Plus className="h-4 w-4" aria-hidden /> Nouvelle entrée
          </ButtonLink>
        }
      />
      {sp.saved && (
        <p role="status" className="mb-4 rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
          Entrée enregistrée.
        </p>
      )}
      {all.length > 0 && (
        <form method="get" className="mb-6 max-w-sm" role="search">
          <Input name="q" defaultValue={q} placeholder="Rechercher dans le journal…" aria-label="Rechercher dans le journal" />
        </form>
      )}
      {entries.length ? (
        <ol className="space-y-4">
          {entries.map((e) => (
            <li key={e.id}>
              <Card className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold">{capitalize(formatDateLong(e.entryDate))}</h2>
                  <ButtonLink href={`/journal/${e.id}`} variant="ghost" size="sm" aria-label="Modifier l'entrée">
                    <Pencil className="h-3.5 w-3.5" aria-hidden /> Modifier
                  </ButtonLink>
                </div>
                <dl className="mt-3 grid gap-4 md:grid-cols-2">
                  {JOURNAL_FIELDS.filter((f) => e[f.name].trim()).map((f) => (
                    <div key={f.name}>
                      <dt className="text-[12px] font-medium uppercase tracking-wider text-faint">{f.label}</dt>
                      <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">{e[f.name]}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          title={q ? "Aucun résultat" : "Ton journal est vide"}
          description={q ? undefined : "Chaque jour, note ce que tu as appris, réussi et ce qui reste à revoir. C'est ta meilleure source de révision."}
          action={!q ? <ButtonLink href="/journal/new">Écrire ma première entrée</ButtonLink> : <Link href="/journal" className="text-sm text-accent-text">Effacer la recherche</Link>}
        />
      )}
    </div>
  );
}
