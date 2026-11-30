import { Sidebar } from "@/components/layout/sidebar";
import { requireAuth } from "@/lib/auth";
import { isSeeded } from "@/lib/seed";
import { getSql } from "@/lib/db";
import { getProgressData } from "@/lib/data/queries";
import { isOverdue } from "@/lib/progress";
import { SetupRequired } from "@/components/layout/setup-required";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireAuth();
  if (!(await isSeeded(getSql()))) return <SetupRequired />;
  const data = await getProgressData();
  const overdue = data.progressTasks.filter((t) => isOverdue(data.settings.startDate, data.today, t)).length;

  return (
    <div className="min-h-screen">
      <Sidebar badges={{ "/tasks": overdue }} />
      <main className="lg:pl-60">
        <div className="mx-auto w-full max-w-6xl animate-fade-in px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
