"use client";

import { useActionState } from "react";
import { updateSkillNotes } from "@/lib/actions/settings";
import { initialState } from "@/lib/actions/common";
import { Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function SkillNotes({ id, notes }: { id: number; notes: string }) {
  const [state, action] = useActionState(updateSkillNotes.bind(null, id), initialState);
  return (
    <form action={action} className="space-y-2">
      <Textarea name="notes" defaultValue={notes} rows={2} aria-label="Notes sur la compétence" placeholder="Points forts, lacunes, preuves…" />
      <div className="flex items-center gap-3">
        <SubmitButton size="sm" variant="ghost" pendingText="…">
          Enregistrer
        </SubmitButton>
        {state.ok && state.message && <span role="status" className="text-xs text-success">{state.message}</span>}
        {state.error && <span role="alert" className="text-xs text-danger">{state.error}</span>}
      </div>
    </form>
  );
}
