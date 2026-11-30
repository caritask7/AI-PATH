import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { ProjectForm } from "@/components/projects/project-form";
import { createProject } from "@/lib/actions/projects";

export const metadata = { title: "Nouveau projet" };

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Nouveau projet" description="Un projet personnel en plus des six projets du programme." />
      <Card>
        <CardContent className="pt-5">
          <ProjectForm
            action={createProject}
            submitLabel="Créer le projet"
            values={{ name: "", description: "", objective: "", technologies: [], status: "not_started", startDate: null, dueDate: null, githubUrl: "", demoUrl: "", notes: "" }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
