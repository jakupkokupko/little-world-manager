import { createFileRoute } from "@tanstack/react-router";
import { useBaby, babyImage } from "@/lib/babies";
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

  const mood = (c.emotions["Joy"] ?? 0) > 65 ? "Cheerful" : (c.emotions["Sensitivity"] ?? 0) > 60 ? "Tender" : "Content";

  return (
    <Shell>
      <ScreenHeader title="Character & Emotions" subtitle={baby.name} />

      <section className="mx-5 flex items-center gap-4 rounded-3xl bg-mint p-4 text-mint-foreground">
        <img src={babyImage(baby)} alt={baby.name} width={1024} height={1024} className="h-20 w-20 object-contain" />
        <div>
          <p className="text-sm opacity-70">Current mood</p>
          <p className="font-display text-2xl font-semibold">{mood}</p>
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
