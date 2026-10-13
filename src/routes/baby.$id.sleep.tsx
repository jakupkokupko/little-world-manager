import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, MoonStar } from "lucide-react";
import { useBaby } from "@/lib/babies";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/baby/$id/sleep")({
  head: () => ({
    meta: [
      { title: "Adaptive Sleep Mode — Nurture AI" },
      { name: "description", content: "Customize your AI baby's sleep cycles and bedtime." },
      { property: "og:title", content: "Adaptive Sleep Mode — Nurture AI" },
      { property: "og:description", content: "Customize your AI baby's sleep cycles and bedtime." },
    ],
  }),
  component: Sleep,
});

function toMin(t: string) {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
}

/** Minutes of overnight sleep between bedtime and wake-up. */
function nightMinutes(bedtime: string, wake: string) {
  return (toMin(wake) - toMin(bedtime) + 1440) % 1440;
}

function Sleep() {
  const { id } = Route.useParams();
  const { baby, update } = useBaby(id);
  const s = baby.sleep;
  const set = (patch: Partial<typeof s>) => update((b) => ({ ...b, sleep: { ...b.sleep, ...patch } }));

  const night = nightMinutes(s.bedtime, s.wake);

  const age = baby.ageWeeks;
  const calm = baby.character.traits["Calmness"] ?? 50;
  const energetic = baby.character.temperament === "Energetic" || (baby.character.traits["Playfulness"] ?? 50) > 70;
  const plans = [
    {
      id: "age",
      name: `Week ${age} rhythm`,
      why: `Matched to ${baby.name}'s developmental age`,
      bedtime: age < 12 ? "20:00" : "19:30",
      wake: age < 12 ? "07:00" : "06:30",
    },
    {
      id: "temper",
      name: energetic ? "Wind-down boost" : calm < 40 ? "Soothing nights" : "Steady & calm",
      why: energetic
        ? "Earlier bedtime and a longer night for an energetic baby"
        : calm < 40
          ? "Extra night sleep and a slower wind-down for a sensitive baby"
          : "Consistent schedule for a balanced temperament",
      bedtime: energetic ? "19:00" : "19:45",
      wake: energetic ? "06:30" : "07:00",
    },
    {
      id: "family",
      name: "Family-friendly",
      why: "Later evenings that fit around family time",
      bedtime: "21:00",
      wake: "08:00",
    },
  ];

  return (
    <Shell night>
      <ScreenHeader light title="Adaptive Sleep" subtitle={baby.name} />

      <section className="mb-5">
        <h2 className="mb-3 px-5 text-lg font-semibold text-night-foreground">Suggested for {baby.name}</h2>
        <div className="flex snap-x gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {plans.map((p) => {
            const active = s.plan === p.id;
            const mins = nightMinutes(p.bedtime, p.wake);
            return (
              <div key={p.id} className={`w-64 shrink-0 snap-start rounded-3xl p-4 ${active ? "bg-primary text-primary-foreground" : "bg-night-foreground/10 text-night-foreground"}`}>
                <p className="font-display text-lg font-semibold">{p.name}</p>
                <p className="mt-1 text-xs opacity-75">{p.why}</p>
                <p className="mt-3 text-sm">{p.bedtime} – {p.wake}</p>
                <p className="text-sm opacity-80">{Math.floor(mins / 60)}h {mins % 60}m overnight</p>
                <button
                  disabled={s.adaptive}
                  onClick={() => set({ plan: p.id, bedtime: p.bedtime, wake: p.wake })}
                  className={`mt-3 w-full rounded-full py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"}`}
                >
                  {s.adaptive ? "Off in adaptive mode" : active ? "Active plan" : "Apply plan"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-5 rounded-3xl bg-night-foreground/10 p-6 text-center text-night-foreground">
        <p className="text-sm opacity-70">Total daily sleep</p>
        <p className="font-display text-5xl font-semibold">
          {s.adaptive ? "Adaptive" : `${Math.floor(night / 60)}h ${night % 60}m`}
        </p>
        {s.adaptive && <p className="mt-1 text-sm opacity-70">Adjusts automatically to {baby.name}'s activity</p>}
      </section>

      <section className="mx-5 mt-5 space-y-5 rounded-3xl bg-card p-5">
        <div className={`grid grid-cols-2 gap-3 ${s.adaptive ? "opacity-50" : ""}`}>
          <label className="rounded-2xl bg-muted p-3">
            <span className="text-xs text-muted-foreground">Bedtime</span>
            <input type="time" disabled={s.adaptive} value={s.bedtime} onChange={(e) => set({ bedtime: e.target.value, plan: undefined })} className="block w-full bg-transparent font-display text-xl font-semibold outline-none disabled:cursor-not-allowed" />
          </label>
          <label className="rounded-2xl bg-muted p-3">
            <span className="text-xs text-muted-foreground">Wake up</span>
            <input type="time" disabled={s.adaptive} value={s.wake} onChange={(e) => set({ wake: e.target.value, plan: undefined })} className="block w-full bg-transparent font-display text-xl font-semibold outline-none disabled:cursor-not-allowed" />
          </label>
        </div>

        <div className="flex items-center justify-between">
          <div><p className="font-medium">Adaptive mode</p><p className="text-sm text-muted-foreground">Adjusts sleep to baby's activity</p></div>
          <Switch checked={s.adaptive} onCheckedChange={(v) => set({ adaptive: v, plan: undefined })} />
        </div>
        <Link
          to="/baby/$id/routine"
          params={{ id }}
          className="flex items-center gap-3 rounded-2xl bg-muted p-4 transition-colors hover:bg-muted/80"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <MoonStar className="h-5 w-5" />
          </span>
          <span className="flex-1">
            <span className="block font-medium">Sleep routine guidance</span>
            <span className="block text-sm text-muted-foreground">A calm wind-down before {s.bedtime}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
        </Link>
      </section>
    </Shell>
  );
}
