import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { DeleteJournalButton, JournalForm } from "@/components/journal/journal-form";
import { updateJournalEntry } from "@/lib/actions/journal";
import { getJournalEntry } from "@/lib/data/queries";
import { todayIso } from "@/lib/calendar";

export const metadata = { title: "Modifier l'entrée" };

export default async function EditJournalPage(props: PageProps<"/journal/[id]">) {
  const { id } = await props.params;
  const entryId = Number(id);
  if (!Number.isInteger(entryId)) notFound();
  const e = await getJournalEntry(entryId);
  if (!e) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Modifier l'entrée" actions={<DeleteJournalButton id={e.id} />} />
      <Card>
        <CardContent className="pt-5">
          <JournalForm
            action={updateJournalEntry.bind(null, e.id)}
            submitLabel="Enregistrer"
            maxDate={todayIso()}
            values={{
              entryDate: e.entryDate,
              learned: e.learned,
              achieved: e.achieved,
              difficulties: e.difficulties,
              mistakes: e.mistakes,
              toReview: e.toReview,
              observations: e.observations,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
