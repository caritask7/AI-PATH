import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { PageHeader } from "@/components/ui/misc";
import { getProjects } from "@/lib/data/queries";
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_TONE } from "@/lib/labels";
import { formatDate, todayIso } from "@/lib/calendar";
import { pct } from "@/lib/progress";

export const metadata = { title: "Projets" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  const today = todayIso();
  const done = projects.filter((p) => p.status === "done").length;
  return (
    <div>
      <PageHeader
        title="Mes projets"
        description={`${done}/${projects.length} projets terminés`}
        actions={
          <ButtonLink href="/projects/new" variant="secondary">
            <Plus className="h-4 w-4" aria-hidden /> Nouveau projet
          </ButtonLink>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => {
          const stepsDone = p.steps.filter((s) => s.done).length;
          const ratio = p.steps.length ? stepsDone / p.steps.length : p.status === "done" ? 1 : 0;
          const late = p.dueDate && p.dueDate < today && p.status !== "done";
          return (
            <Card key={p.id} className="flex flex-col p-5 transition-colors hover:border-border-strong">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium uppercase tracking-wider text-faint">
                    {p.moduleNumber ? `Module ${p.moduleNumber}` : "Projet personnel"}
                  </p>
                  <Link href={`/projects/${p.id}`} className="mt-1 block font-semibold leading-snug hover:text-accent-text">
                    {p.name}
                  </Link>
                </div>
                <Badge tone={PROJECT_STATUS_TONE[p.status]}>{PROJECT_STATUS_LABEL[p.status]}</Badge>
              </div>
              <p className="mt-2 line-clamp-2 text-[13px] text-muted">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {p.technologies.map((t) => (
                  <span key={t} className="rounded-md bg-bg-subtle px-1.5 py-0.5 text-[11px] text-muted">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-auto pt-4">
                <div className="flex items-center justify-between text-xs text-faint">
                  <span>
                    {stepsDone}/{p.steps.length} étapes
                  </span>
                  <span className="tabular-nums">{pct(ratio)}%</span>
                </div>
                <ProgressBar value={ratio} className="mt-1.5" tone={p.status === "done" ? "success" : "accent"} label={`Avancement de ${p.name}`} />
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint">
                  {p.dueDate && <span className={late ? "text-danger" : undefined}>Fin prévue : {formatDate(p.dueDate)}</span>}
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-text">
                      GitHub <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  )}
                  {p.demoUrl && (
                    <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-text">
                      Démo <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
