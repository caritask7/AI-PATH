"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { initialState, type ActionState } from "@/lib/actions/common";

/**
 * Soumet un formulaire à une Server Action SANS la réinitialisation automatique
 * de React 19 : en cas d'erreur de validation, la saisie est conservée.
 */
export function useActionForm(action: (prev: ActionState, fd: FormData) => Promise<ActionState>) {
  const [state, dispatch, isPending] = useActionState(action, initialState);
  const [transitionPending, start] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    // formulaires « noValidate » : la validation est faite côté serveur (messages en français)
    if (!form.noValidate && !form.reportValidity()) return;
    const fd = new FormData(form);
    start(() => dispatch(fd));
  };
  return { state, onSubmit, pending: isPending || transitionPending };
}
