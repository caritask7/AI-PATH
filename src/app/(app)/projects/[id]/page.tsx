import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { ProjectForm } from "@/components/projects/project-form";
import { DeleteProjectButton, ProjectSteps } from "@/components/projects/project-steps";
import { updateProject } from "@/lib/actions/projects";
import { getProject } from "@/lib/data/queries";
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_TONE } from "@/lib/labels";
import { pct } from "@/lib/progress";

export const metadata = { title: "Projet" };

export default async function ProjectPage(props: PageProps<"/projects/[id]">) {
  const { id } = await props.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) notFound();
  const p = await getProject(projectId);
  if (!p) notFound();
  const stepsDone = p.steps.filter((s) => s.done).length;
  const ratio = p.steps.length ? stepsDone / p.steps.length : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-[13px]">
        <Link href="/projects" className="inline-flex items-center gap-1.5 text-muted hover:text-text">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Projets
        </Link>
        <DeleteProjectButton id={p.id} />
      </div>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={PROJECT_STATUS_TONE[p.status]}>{PROJECT_STATUS_LABEL[p.status]}</Badge>
          {p.moduleNumber && <Badge>Module {p.moduleNumber} · {p.moduleTitle}</Badge>}
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{p.name}</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">{p.objective}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Étapes de réalisation</CardTitle>
            <span className="text-xs text-faint tabular-nums">
              {stepsDone}/{p.steps.length} · {pct(ratio)}%
            </span>
          </CardHeader>
          <CardContent>
            <ProgressBar value={ratio} className="mb-3" tone={ratio === 1 ? "success" : "accent"} label="Avancement du projet" />
            <ProjectSteps projectId={p.id} steps={p.steps} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Fiche du projet</CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectForm
              action={updateProject.bind(null, p.id)}
              submitLabel="Enregistrer"
              values={{
                name: p.name,
                description: p.description,
                objective: p.objective,
                technologies: p.technologies,
                status: p.status,
                startDate: p.startDate,
                dueDate: p.dueDate,
                githubUrl: p.githubUrl,
                demoUrl: p.demoUrl,
                notes: p.notes,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
