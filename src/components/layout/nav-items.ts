import {
  LayoutDashboard, Map, ListChecks, Sparkles, FolderKanban, ClipboardCheck, BookOpen, LineChart, Settings,
} from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/roadmap", label: "Mon parcours", icon: Map },
  { href: "/tasks", label: "Mes tâches", icon: ListChecks },
  { href: "/skills", label: "Compétences", icon: Sparkles },
  { href: "/projects", label: "Projets", icon: FolderKanban },
  { href: "/evaluations", label: "Évaluations", icon: ClipboardCheck },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/progress", label: "Progression", icon: LineChart },
  { href: "/settings", label: "Paramètres", icon: Settings },
] as const;
