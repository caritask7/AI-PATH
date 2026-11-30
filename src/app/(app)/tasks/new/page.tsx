import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { TaskForm } from "@/components/tasks/task-form";
import { createTask } from "@/lib/actions/tasks";
import { getProgressData, getWeeks } from "@/lib/data/queries";
import { programPosition } from "@/lib/calendar";

export const metadata = { title: "Nouvelle tâche" };

export default async function NewTaskPage() {
  const [weeks, data] = await Promise.all([getWeeks(), getProgressData()]);
  const pos = programPosition(data.settings.startDate, data.today);
  const running = pos.phase === "running";
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Nouvelle tâche" description="Ajoute une tâche personnelle, planifiée dans une semaine du programme ou non." />
      <Card>
        <CardContent className="pt-5">
          <TaskForm
            action={createTask}
            weeks={weeks}
            submitLabel="Créer la tâche"
            cancelHref="/tasks"
            values={{
              title: "",
              description: "",
              week: running ? pos.week : null,
              day: running ? Math.min(pos.day, 6) : null,
              estimatedMinutes: 45,
              priority: "medium",
              status: "todo",
              resources: [],
              validationCriteria: [],
              notes: "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
