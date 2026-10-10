import { createFileRoute } from "@tanstack/react-router";
import { useBaby, babyImage } from "@/lib/babies";
import { computeMoods } from "@/lib/mood";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/baby/$id/character")({
  head: () => ({
    meta: [
      { title: "Character & Emotions — Nurture AI" },
      { name: "description", content: "Shape your AI baby's personality and emotional responses." },
      { property: "og:title", content: "Character & Emotions — Nurture AI" },
      { property: "og:description", content: "Shape your AI baby's personality and emotional responses." },
    ],
  }),
  component: Character,
});

const temperaments = ["Calm", "Balanced", "Energetic", "Gentle"];

function Character() {
  const { id } = Route.useParams();
  const { baby, update } = useBaby(id);
  const c = baby.character;

  const setGroup = (group: "traits" | "emotions", key: string, v: number) =>
    update((b) => ({ ...b, character: { ...b.character, [group]: { ...b.character[group], [key]: v } } }));

  const { moods, energy, sleep } = computeMoods(baby);
  const top = moods[0]!;
  const others = moods.slice(1, 4);
  const sleepLabel = sleep.ratio < 0.8 ? "Under-slept" : sleep.ratio > 1.15 ? "Oversleeping" : "Well rested";

  return (
    <Shell>
      <ScreenHeader title="Character & Emotions" subtitle={baby.name} />

      <section className="mx-5 rounded-3xl bg-mint p-4 text-mint-foreground">
        <div className="flex items-center gap-4">
          <img src={babyImage(baby)} alt={baby.name} width={1024} height={1024} className="h-20 w-20 object-contain" />
          <div className="flex-1">
            <p className="text-sm opacity-70">Current mood</p>
            <p className="font-display text-2xl font-semibold">{top.emoji} {top.name}</p>
            <p className="text-xs opacity-80">{top.description}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {others.map((m) => (
            <span key={m.name} className="rounded-full bg-background/60 px-2.5 py-1 text-xs font-medium">
              {m.emoji} {m.name} · {m.score}%
            </span>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-2xl bg-background/60 p-2.5">
            <p className="opacity-70">Energy</p>
            <div className="mt-1 h-1.5 rounded-full bg-background"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${energy}%` }} /></div>
            <p className="mt-1 font-semibold">{energy}%</p>
          </div>
          <div className="rounded-2xl bg-background/60 p-2.5">
            <p className="opacity-70">Sleep</p>
            <p className="mt-1 font-semibold">{sleep.hours}h / {sleep.recommended}h</p>
            <p className="opacity-80">{sleepLabel}</p>
          </div>
        </div>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-lg font-semibold">Temperament</h2>
        <div className="grid grid-cols-2 gap-2">
          {temperaments.map((t) => (
            <button
              key={t}
              onClick={() => update((b) => ({ ...b, character: { ...b.character, temperament: t } }))}
              className={`rounded-xl py-2.5 text-sm font-medium transition ${c.temperament === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {(["traits", "emotions"] as const).map((group) => (
        <section key={group} className="mx-5 mt-5 space-y-5 rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="text-lg font-semibold">{group === "traits" ? "Character traits" : "Emotional response"}</h2>
          {Object.entries(c[group]).map(([k, v]) => (
            <div key={k}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">{k}</span>
                <span className="text-muted-foreground">{v}%</span>
              </div>
              <Slider min={0} max={100} step={5} value={[v]} onValueChange={([n]) => setGroup(group, k, n ?? 0)} />
            </div>
          ))}
        </section>
      ))}
    </Shell>
  );
}
