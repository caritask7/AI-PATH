import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { TaskForm } from "@/components/tasks/task-form";
import { updateTask } from "@/lib/actions/tasks";
import { getSettings, getTask, getWeeks } from "@/lib/data/queries";

export const metadata = { title: "Modifier la tâche" };

export default async function EditTaskPage(props: PageProps<"/tasks/[id]/edit">) {
  const { id } = await props.params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId)) notFound();
  const settings = await getSettings();
  const [task, weeks] = await Promise.all([getTask(taskId, settings.startDate), getWeeks()]);
  if (!task) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Modifier la tâche" description={task.title} />
      <Card>
        <CardContent className="pt-5">
          <TaskForm
            action={updateTask.bind(null, task.id)}
            weeks={weeks}
            submitLabel="Enregistrer"
            cancelHref={`/tasks/${task.id}`}
            values={{
              title: task.title,
              description: task.description,
              week: task.weekNumber,
              day: task.day,
              estimatedMinutes: task.estimatedMinutes,
              priority: task.priority,
              status: task.status,
              resources: task.resources,
              validationCriteria: task.validationCriteria,
              notes: task.notes,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
