import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { JournalForm } from "@/components/journal/journal-form";
import { createJournalEntry } from "@/lib/actions/journal";
import { todayIso } from "@/lib/calendar";

export const metadata = { title: "Nouvelle entrée" };

export default function NewJournalPage() {
  const today = todayIso();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Nouvelle entrée de journal" description="Remplis au moins une rubrique." />
      <Card>
        <CardContent className="pt-5">
          <JournalForm
            action={createJournalEntry}
            submitLabel="Enregistrer"
            maxDate={today}
            values={{ entryDate: today, learned: "", achieved: "", difficulties: "", mistakes: "", toReview: "", observations: "" }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
