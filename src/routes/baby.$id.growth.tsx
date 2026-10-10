import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useBaby } from "@/lib/babies";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";

export const Route = createFileRoute("/baby/$id/growth")({
  head: () => ({
    meta: [
      { title: "Growth Statistics — Nurture AI" },
      { name: "description", content: "Track your AI baby's height, weight and learning milestones." },
      { property: "og:title", content: "Growth Statistics — Nurture AI" },
      { property: "og:description", content: "Track your AI baby's height, weight and learning milestones." },
    ],
  }),
  component: Growth,
});

const metrics = [
  { key: "height", label: "Height", unit: "cm" },
  { key: "weight", label: "Weight", unit: "kg" },
  { key: "words", label: "Words", unit: "" },
] as const;

function Growth() {
  const { id } = Route.useParams();
  const { baby } = useBaby(id);
  const [metric, setMetric] = useState<(typeof metrics)[number]["key"]>("height");
  const data = baby.growth;
  const values = data.map((d) => d[metric]);
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const latest = data[data.length - 1]!;

  const milestones = [
    { label: "Recognizes voices", done: baby.ageWeeks >= 2 },
    { label: "First smile", done: baby.ageWeeks >= 4 },
    { label: "Babbling", done: baby.ageWeeks >= 6 },
    { label: "First word", done: baby.ageWeeks >= 10 },
  ];

  return (
    <Shell>
      <ScreenHeader title="Growth Statistics" subtitle={`${baby.name} · week ${baby.ageWeeks}`} />

      <div className="grid grid-cols-3 gap-3 px-5">
        {metrics.map((m) => (
          <div key={m.key} className="rounded-2xl bg-card p-3 shadow-soft">
            <p className="text-xs text-muted-foreground">{m.label}</p>
            <p className="font-display text-xl font-semibold">
              {Number(latest[m.key]).toFixed(m.key === "words" ? 0 : 1)}
              <span className="ml-0.5 text-xs text-muted-foreground">{m.unit}</span>
            </p>
          </div>
        ))}
      </div>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-4 flex gap-2 rounded-full bg-muted p-1">
          {metrics.map((m) => (
            <button
              key={m.key}
              onClick={() => setMetric(m.key)}
              className={`flex-1 rounded-full py-1.5 text-sm font-medium transition ${metric === m.key ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex h-44 items-end gap-2">
          {data.map((d) => {
            const h = max === min ? 100 : 20 + ((d[metric] - min) / (max - min)) * 80;
            return (
              <div key={d.week} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-lg bg-primary/80 transition-all" style={{ height: `${h}%` }} />
                <span className="text-[10px] text-muted-foreground">W{d.week}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-lg font-semibold">Milestones</h2>
        <ul className="space-y-3">
          {milestones.map((m) => (
            <li key={m.label} className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${m.done ? "bg-mint" : "bg-border"}`} />
              <span className={m.done ? "" : "text-muted-foreground"}>{m.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
