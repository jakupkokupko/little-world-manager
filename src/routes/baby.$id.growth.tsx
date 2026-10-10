import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Plus, Trash2, Award } from "lucide-react";
import { useBaby, type Milestone, type GrowthPoint } from "@/lib/babies";
import { sleepSummary } from "@/lib/mood";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/baby/$id/growth")({
  head: () => ({
    meta: [
      { title: "Growth Statistics — Nurture AI" },
      { name: "description", content: "Track your AI baby's height, weight, sleep and milestones." },
      { property: "og:title", content: "Growth Statistics — Nurture AI" },
      { property: "og:description", content: "Track your AI baby's height, weight, sleep and milestones." },
    ],
  }),
  component: Growth,
});

const metrics = [
  { key: "height", label: "Height", unit: "cm", digits: 1 },
  { key: "weight", label: "Weight", unit: "kg", digits: 2 },
  { key: "words", label: "Words", unit: "", digits: 0 },
  { key: "sleep", label: "Sleep", unit: "h", digits: 1 },
] as const;
type MetricKey = (typeof metrics)[number]["key"];

const suggestions: Record<string, string[]> = {
  Motor: ["Holds head up", "Rolls over", "Reaches for toys", "Sits without support", "Crawls", "Pulls to stand", "First steps", "Pincer grasp"],
  Social: ["First smile", "Laughs out loud", "Recognizes parents", "Plays peekaboo", "Waves bye-bye", "Shows affection", "Stranger awareness"],
  Cognitive: ["Tracks objects", "Recognizes voices", "Object permanence", "Explores by mouthing", "Finds hidden toy", "Imitates gestures", "Solves simple puzzle"],
  Language: ["First coo", "Babbles", "Responds to name", "First word", "Says mama/dada", "Understands no", "Two-word phrase"],
};
const categories = ["Motor", "Social", "Cognitive", "Language"];

function Growth() {
  const { id } = Route.useParams();
  const { baby, update } = useBaby(id);
  const [metric, setMetric] = useState<MetricKey>("height");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Motor");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  const data = baby.growth;
  const m = metrics.find((x) => x.key === metric)!;
  const latest = data[data.length - 1]!;
  const prev = data[data.length - 2];
  const daily = sleepSummary(baby).planned;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = (new Date().getDay() + 6) % 7;
  const sleepDays = Array.from({ length: 7 }, (_, i) => {
    const d = (today - 6 + i + 7) % 7;
    const jitter = i === 6 ? 0 : (Math.sin((i + 1) * 12.9898 + baby.ageWeeks) * 0.35);
    return { label: i === 6 ? "Today" : days[d]!, sleep: +(daily + jitter).toFixed(1) };
  });
  const isSleep = metric === "sleep";
  const chartData = isSleep ? sleepDays : data.map((p) => ({ ...p, label: `W${p.week}` }));
  const value = (k: MetricKey) => (k === "sleep" ? daily : latest[k]);
  const delta = isSleep ? daily - sleepDays[5]!.sleep : prev ? latest[metric] - prev[metric] : 0;
  const config = { [metric]: { label: m.label, color: "var(--primary)" } } satisfies ChartConfig;

  const save = () => {
    if (!title.trim()) return;
    const ms: Milestone = { id: `m-${Date.now()}`, title: title.trim(), category, date, note: note.trim() || undefined };
    update((b) => ({ ...b, milestones: [ms, ...b.milestones].sort((a, z) => z.date.localeCompare(a.date)) }));
    setTitle(""); setNote(""); setOpen(false);
  };

  const [entryOpen, setEntryOpen] = useState(false);
  const [entry, setEntry] = useState({ week: "", height: "", weight: "", words: "", sleep: "" });
  const openEntry = (week?: number) => {
    const existing = typeof week === "number" ? data.find((p) => p.week === week) : undefined;
    const base = existing ?? { ...latest, week: latest.week + 1 };
    setEntry({ week: String(base.week), height: String(base.height), weight: String(base.weight), words: String(base.words), sleep: String(base.sleep) });
    setEntryOpen(true);
  };
  const saveEntry = () => {
    const n = (s: string) => Math.max(0, Number(s) || 0);
    const week = Math.max(1, Math.round(n(entry.week)));
    const p: GrowthPoint = { week, height: n(entry.height), weight: n(entry.weight), words: Math.round(n(entry.words)), sleep: daily };
    update((b) => ({
      ...b,
      ageWeeks: Math.max(b.ageWeeks, week),
      growth: [...b.growth.filter((x) => x.week !== week), p].sort((a, z) => a.week - z.week),
    }));
    setEntryOpen(false);
  };

  return (
    <Shell>
      <ScreenHeader title="Growth Statistics" subtitle={`${baby.name} · week ${baby.ageWeeks}`} />

      <div className="grid grid-cols-4 gap-2 px-5">
        {metrics.map((x) => (
          <button
            key={x.key}
            onClick={() => setMetric(x.key)}
            className={`rounded-2xl p-2.5 text-left transition ${metric === x.key ? "bg-primary text-primary-foreground shadow-soft" : "bg-card shadow-soft"}`}
          >
            <p className="text-[11px] opacity-70">{x.label}</p>
            <p className="font-display text-base font-semibold">
              {value(x.key).toFixed(x.digits === 2 ? 1 : x.digits)}
              <span className="ml-0.5 text-[10px] opacity-70">{x.unit}</span>
            </p>
          </button>
        ))}
      </div>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{isSleep ? "Daily sleep · last 7 days (from sleep plan)" : `${m.label} over ${data.length} weeks`}</p>
            <p className="font-display text-3xl font-semibold">
              {value(metric).toFixed(m.digits)} <span className="text-base text-muted-foreground">{isSleep ? "h / day" : m.unit}</span>
            </p>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
            {delta >= 0 ? "+" : ""}{delta.toFixed(m.digits)} {m.unit} {isSleep ? "vs yesterday" : "this week"}
          </span>
        </div>
        <ChartContainer config={config} className="h-52 w-full">
          <AreaChart data={chartData} margin={{ left: -18, right: 6, top: 8 }}>
            <defs>
              <linearGradient id="fillMetric" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={`var(--color-${metric})`} stopOpacity={0.4} />
                <stop offset="95%" stopColor={`var(--color-${metric})`} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
            <YAxis tickLine={false} axisLine={false} fontSize={11} domain={["auto", "auto"]} />
            <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, p) => (isSleep ? p[0]?.payload.label : `Week ${p[0]?.payload.week}`)} />} />
            <Area dataKey={metric} type="monotone" stroke={`var(--color-${metric})`} strokeWidth={2.5} fill="url(#fillMetric)" dot={{ r: 2.5 }} />
          </AreaChart>
        </ChartContainer>
        <button onClick={() => openEntry()} className="mt-3 flex w-full items-center justify-center gap-1 rounded-full bg-accent py-2.5 text-sm font-medium text-accent-foreground">
          <Plus className="h-4 w-4" /> Enter measurement
        </button>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-lg font-semibold">Recent measurements</h2>
        <ul className="space-y-2">
          {[...data].reverse().slice(0, 5).map((p) => (
            <li key={p.week} className="flex items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-sm">
              <span className="w-10 font-semibold">W{p.week}</span>
              <span className="flex-1 text-muted-foreground">{p.height}cm · {p.weight}kg · {p.words}w</span>
              <button aria-label="Edit" onClick={() => openEntry(p.week)} className="text-xs font-medium text-primary">Edit</button>
              {data.length > 1 && (
                <button aria-label="Delete measurement" onClick={() => update((b) => ({ ...b, growth: b.growth.filter((x) => x.week !== p.week) }))} className="text-muted-foreground">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <Dialog open={entryOpen} onOpenChange={setEntryOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader><DialogTitle>Enter measurement</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            {([["week", "Week"], ["height", "Height (cm)"], ["weight", "Weight (kg)"], ["words", "Words"]] as const).map(([k, label]) => (
              <label key={k} className="text-xs text-muted-foreground">
                {label}
                <input type="number" inputMode="decimal" step="any" min={0} value={entry[k]} onChange={(e) => setEntry((s) => ({ ...s, [k]: e.target.value }))} className="mt-1 w-full rounded-xl bg-muted px-3 py-2.5 text-base text-foreground outline-none focus:ring-2 focus:ring-ring" />
              </label>
            ))}
          </div>
          <button onClick={saveEntry} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground">Save measurement</button>
        </DialogContent>
      </Dialog>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Milestones</h2>
          <button onClick={() => setOpen(true)} className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
            <Plus className="h-4 w-4" /> Log
          </button>
        </div>
        {baby.milestones.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No milestones yet. Log the first one!</p>
        ) : (
          <ul className="space-y-3">
            {baby.milestones.map((ms) => (
              <li key={ms.id} className="flex items-start gap-3 rounded-2xl bg-muted p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint text-mint-foreground"><Award className="h-4 w-4" /></span>
                <div className="flex-1">
                  <p className="font-medium">{ms.title}</p>
                  <p className="text-xs text-muted-foreground">{ms.category} · {new Date(ms.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>
                  {ms.note && <p className="mt-1 text-sm">{ms.note}</p>}
                </div>
                <button aria-label="Delete milestone" onClick={() => update((b) => ({ ...b, milestones: b.milestones.filter((x) => x.id !== ms.id) }))} className="text-muted-foreground">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader><DialogTitle>Log a milestone</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What happened?" maxLength={60} className="w-full rounded-xl bg-muted px-4 py-3 outline-none focus:ring-2 focus:ring-ring" />
            <div className="flex flex-wrap gap-2">
              {(suggestions[category] ?? []).map((s) => (
                <button key={s} onClick={() => setTitle(s)} className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground">{s}</button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {categories.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={`rounded-lg py-2 text-xs font-medium ${category === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{c}</button>
              ))}
            </div>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl bg-muted px-4 py-3 outline-none" />
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" maxLength={200} rows={2} className="w-full rounded-xl bg-muted px-4 py-3 outline-none" />
            <button onClick={save} disabled={!title.trim()} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-50">Save milestone</button>
          </div>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
