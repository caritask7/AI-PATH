"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteEvaluationResult } from "@/lib/actions/evaluations";
import { Button } from "@/components/ui/button";

export function DeleteResultButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer ce résultat de l'historique ?")) start(() => deleteEvaluationResult(id));
      }}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Supprimer ce résultat
    </Button>
  );
}
