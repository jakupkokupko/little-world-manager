import { createFileRoute, Link } from "@tanstack/react-router";
import { BedDouble, BookOpen, Droplets, HeartHandshake, Milk, MoonStar, Sunset } from "lucide-react";
import { useBaby } from "@/lib/babies";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";

export const Route = createFileRoute("/baby/$id/routine")({
  head: () => ({
    meta: [
      { title: "Sleep Routine Guidance — Nurture AI" },
      { name: "description", content: "A calm, repeatable wind-down routine built around your AI baby's bedtime." },
      { property: "og:title", content: "Sleep Routine Guidance — Nurture AI" },
      { property: "og:description", content: "A calm, repeatable wind-down routine built around your AI baby's bedtime." },
    ],
  }),
  component: Routine,
});

function toMin(t: string) {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
}

function fmt(mins: number) {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function Routine() {
  const { id } = Route.useParams();
  const { baby } = useBaby(id);
  const bedtime = toMin(baby.sleep.bedtime);
  const age = baby.ageWeeks;
  const calm = baby.character.traits["Calmness"] ?? 50;
  const curious = baby.character.traits["Curiosity"] ?? 50;
  const energetic = baby.character.temperament === "Energetic";

  const windDown = energetic ? 60 : age < 12 ? 40 : 45;
  const start = bedtime - windDown;

  const steps = [
    { at: 1, Icon: Sunset, title: "Lights low, screens away", detail: "Drop the room to one low light and put screens out of sight. This is the first cue that night is coming." },
    { at: 0.8, Icon: Droplets, title: "Warm bath", detail: "Five to eight minutes in lukewarm water, quiet and unhurried. It is a signal, not playtime." },
    { at: 0.6, Icon: HeartHandshake, title: "Slow massage", detail: "Two minutes of firm, slow strokes along the back, arms and feet. Slow pressure settles the nervous system." },
    { at: 0.4, Icon: Milk, title: "Last feed", detail: "Feed in the dim light, not the dark, so the cot stays the place where sleep happens." },
    { at: 0.22, Icon: BookOpen, title: "One short book or lullaby", detail: "The same book, the same song, every single night. Predictability is what actually calms a baby." },
    { at: 0.05, Icon: BedDouble, title: "Into the cot, drowsy but awake", detail: "Put baby down while still a little awake, so they can finish falling asleep on their own." },
  ].map((s) => ({ ...s, time: fmt(bedtime - Math.round((windDown * s.at) / 5) * 5) }));

  const notes = [
    age < 12
      ? "Under twelve weeks the wind-down stays short on purpose — newborns cannot hold a long sequence yet. Do the same steps in the same order and let the length grow with age."
      : `At ${age} weeks the order matters far more than the clock. ${baby.name} learns the routine by sequence, not by the time on the wall.`,
    energetic
      ? `${baby.name} runs hot, so the wind-down starts ${windDown} minutes early and the bath and massage do most of the work.`
      : calm < 40
        ? `${baby.name} is sensitive to stimulation — keep the bath brief and the massage firm rather than ticklish.`
        : `${baby.name} settles steadily, so a calm, unhurried pace through the steps is all this needs.`,
    curious > 70
      ? "Curious babies fight wind-down because there is too much to look at. Keep the room bare and the light low in one spot."
      : "Keep the room the same each night — the same corner, the same lamp, the same low voice.",
  ];

  return (
    <Shell night>
      <ScreenHeader light title="Sleep Routine" subtitle={baby.name} />

      <section className="mx-5 rounded-3xl bg-night-foreground/10 p-6 text-center text-night-foreground">
        <p className="text-sm opacity-70">Wind-down window</p>
        <p className="font-display text-4xl font-semibold">{fmt(start)} – {baby.sleep.bedtime}</p>
        <p className="mt-1 text-sm opacity-70">{windDown} minutes, same order every night</p>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-night-foreground/10 p-5 text-night-foreground">
        <h2 className="mb-4 font-display text-lg font-semibold">Tonight's order</h2>
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/25 text-primary">
                  <s.Icon className="h-4 w-4" />
                </span>
                {i < steps.length - 1 && <span className="mt-1 w-px flex-1 bg-night-foreground/25" />}
              </div>
              <div className="pb-1">
                <p className="text-xs opacity-70">{s.time}</p>
                <p className="font-medium">{s.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed opacity-75">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-night-foreground/10 p-5 text-night-foreground">
        <h2 className="mb-3 font-display text-lg font-semibold">Tuned to {baby.name}</h2>
        <ul className="space-y-2 text-sm opacity-80">
          {notes.map((n) => (
            <li key={n} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-night-foreground/60" />
              <span className="leading-relaxed">{n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-5 mt-5 rounded-3xl bg-night-foreground/10 p-5 text-night-foreground">
        <h2 className="mb-3 font-display text-lg font-semibold">When it goes sideways</h2>
        <ul className="space-y-2 text-sm opacity-80">
          {[
            "Watch for early sleepy signs — eye rubbing, staring off, turning away — and start the routine then, even if it is early.",
            "If bedtime slips, keep the order and stretch the gaps rather than skipping steps.",
            "Run the whole wind-down in the room where baby sleeps, so the room itself becomes the cue.",
            "One missed night is fine. Two is when the routine needs restarting from step one.",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-night-foreground/60" />
              <span className="leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </section>

      {baby.sleep.adaptive && (
        <section className="mx-5 mt-5 flex items-start gap-3 rounded-3xl bg-primary/15 p-5 text-primary-foreground">
          <MoonStar className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-relaxed">
            Adaptive mode is on, so {baby.name}'s bedtime shifts with the day's activity. The routine never changes — only the time it starts.
          </p>
        </section>
      )}

      <div className="px-5 pt-6">
        <Link
          to="/baby/$id/sleep"
          params={{ id }}
          className="block rounded-full bg-night-foreground/10 py-3 text-center text-sm font-semibold text-night-foreground transition-colors hover:bg-night-foreground/20"
        >
          Back to sleep settings
        </Link>
      </div>
    </Shell>
  );
}
