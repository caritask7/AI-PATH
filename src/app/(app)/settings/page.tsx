import { Download, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { ResetForm, SettingsForm } from "@/components/settings/settings-forms";
import { getSettings } from "@/lib/data/queries";
import { formatDateFull, programEndDate } from "@/lib/calendar";

export const metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Paramètres" />
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Objectif et organisation</CardTitle>
            <CardDescription className="mt-1">
              Programme du {formatDateFull(s.startDate)} au {formatDateFull(programEndDate(s.startDate))} · 45 min de théorie, 1 h 30 de pratique,
              45 min de projet/révision par jour, 1 jour de repos par semaine.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <SettingsForm values={s} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Mes données</CardTitle>
            <CardDescription className="mt-1">Exporte une sauvegarde complète (tâches, temps, évaluations, journal, projets) au format JSON.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <a href="/api/export" className={buttonClass("secondary")} download>
            <Download className="h-4 w-4" aria-hidden /> Exporter mes données
          </a>
        </CardContent>
      </Card>

      <Card className="border-danger/30">
        <CardHeader>
          <div>
            <CardTitle className="text-danger">Zone de danger</CardTitle>
            <CardDescription className="mt-1">
              Efface toute la progression (statuts, temps, évaluations, journal, notes, projets) et recharge le programme initial. Pense à exporter
              tes données avant. Les paramètres sont conservés.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ResetForm />
        </CardContent>
      </Card>

      <p className="flex items-start gap-2 text-xs text-faint">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Les données sont stockées dans ta base PostgreSQL Supabase et ne sont accessibles que par le serveur de l&apos;application (aucune clé n&apos;est
        envoyée au navigateur). Pour changer de mot de passe : génère un nouveau hash avec « npm run hash-password » et mets à jour AUTH_PASSWORD_HASH.
      </p>
    </div>
  );
}
