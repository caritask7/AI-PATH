"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { fromZodError, str, type ActionState } from "./common";
import { journalSchema } from "./schemas";

function parse(fd: FormData) {
  return journalSchema.safeParse({
    entryDate: str(fd, "entryDate"),
    learned: str(fd, "learned"),
    achieved: str(fd, "achieved"),
    difficulties: str(fd, "difficulties"),
    mistakes: str(fd, "mistakes"),
    toReview: str(fd, "toReview"),
    observations: str(fd, "observations"),
  });
}

export async function createJournalEntry(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parse(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  await getSql()`
    insert into journal_entries (entry_date, learned, achieved, difficulties, mistakes, to_review, observations)
    values (${v.entryDate}, ${v.learned}, ${v.achieved}, ${v.difficulties}, ${v.mistakes}, ${v.toReview}, ${v.observations})`;
  revalidatePath("/", "layout");
  redirect("/journal?saved=1");
}

export async function updateJournalEntry(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parse(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  await getSql()`
    update journal_entries set entry_date = ${v.entryDate}, learned = ${v.learned}, achieved = ${v.achieved},
      difficulties = ${v.difficulties}, mistakes = ${v.mistakes}, to_review = ${v.toReview}, observations = ${v.observations}
    where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/journal?saved=1");
}

export async function deleteJournalEntry(id: number): Promise<void> {
  await requireAuth();
  await getSql()`delete from journal_entries where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/journal");
}
