"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface WeeklyPoint {
  label: string;
  hours: number;
  tasksDone: number;
}

export function WeeklyChart({ data, target }: { data: WeeklyPoint[]; target: number }) {
  return (
    <div className="h-48 w-full" role="img" aria-label={`Heures travaillées par semaine (objectif ${target} h)`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--text-faint)", fontSize: 11 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--text-faint)", fontSize: 11 }} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: "var(--surface-hover)" }}
            contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "var(--text)" }}
            formatter={(value, name) => (name === "hours" ? [`${value} h`, "Heures"] : [String(value), "Tâches terminées"])}
          />
          <Bar dataKey="hours" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
