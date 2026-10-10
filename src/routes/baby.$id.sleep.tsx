import { createFileRoute } from "@tanstack/react-router";
import { useBaby } from "@/lib/babies";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/baby/$id/sleep")({
  head: () => ({
    meta: [
      { title: "Adaptive Sleep Mode — Nurture AI" },
      { name: "description", content: "Customize your AI baby's sleep cycles, naps and bedtime." },
      { property: "og:title", content: "Adaptive Sleep Mode — Nurture AI" },
      { property: "og:description", content: "Customize your AI baby's sleep cycles, naps and bedtime." },
    ],
  }),
  component: Sleep,
});

function toMin(t: string) {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
}

function Sleep() {
  const { id } = Route.useParams();
  const { baby, update } = useBaby(id);
  const s = baby.sleep;
  const set = (patch: Partial<typeof s>) => update((b) => ({ ...b, sleep: { ...b.sleep, ...patch } }));

  const night = (toMin(s.wake) - toMin(s.bedtime) + 1440) % 1440;
  const total = night + s.naps * s.napLength;
  const cycles = Math.floor(night / 90);

  return (
    <Shell night>
      <ScreenHeader light title="Adaptive Sleep" subtitle={baby.name} />

      <section className="mx-5 rounded-3xl bg-night-foreground/10 p-6 text-center text-night-foreground">
        <p className="text-sm opacity-70">Total daily sleep</p>
        <p className="font-display text-5xl font-semibold">
          {Math.floor(total / 60)}h {total % 60}m
        </p>
        <p className="mt-1 text-sm opacity-70">{cycles} night cycles · 90 min each</p>
        <div className="mt-4 flex gap-1">
          {Array.from({ length: cycles }).map((_, i) => (
            <div key={i} className="h-2 flex-1 rounded-full bg-primary" style={{ opacity: 0.5 + (i % 2) * 0.5 }} />
          ))}
        </div>
      </section>

      <section className="mx-5 mt-5 space-y-5 rounded-3xl bg-card p-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="rounded-2xl bg-muted p-3">
            <span className="text-xs text-muted-foreground">Bedtime</span>
            <input type="time" value={s.bedtime} onChange={(e) => set({ bedtime: e.target.value })} className="block w-full bg-transparent font-display text-xl font-semibold outline-none" />
          </label>
          <label className="rounded-2xl bg-muted p-3">
            <span className="text-xs text-muted-foreground">Wake up</span>
            <input type="time" value={s.wake} onChange={(e) => set({ wake: e.target.value })} className="block w-full bg-transparent font-display text-xl font-semibold outline-none" />
          </label>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-sm"><span className="font-medium">Naps per day</span><span className="text-muted-foreground">{s.naps}</span></div>
          <Slider min={0} max={4} step={1} value={[s.naps]} onValueChange={([v]) => set({ naps: v ?? 0 })} />
        </div>
        <div>
          <div className="mb-2 flex justify-between text-sm"><span className="font-medium">Nap length</span><span className="text-muted-foreground">{s.napLength} min</span></div>
          <Slider min={15} max={120} step={15} value={[s.napLength]} onValueChange={([v]) => set({ napLength: v ?? 15 })} />
        </div>

        <div className="flex items-center justify-between">
          <div><p className="font-medium">Adaptive mode</p><p className="text-sm text-muted-foreground">Adjusts cycles to baby's activity</p></div>
          <Switch checked={s.adaptive} onCheckedChange={(v) => set({ adaptive: v })} />
        </div>
        <div className="flex items-center justify-between">
          <div><p className="font-medium">White noise</p><p className="text-sm text-muted-foreground">Soothing sounds while sleeping</p></div>
          <Switch checked={s.whiteNoise} onCheckedChange={(v) => set({ whiteNoise: v })} />
        </div>
      </section>
    </Shell>
  );
}
