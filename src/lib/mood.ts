import type { Baby } from "./babies";

export type Mood = { name: string; emoji: string; description: string; score: number };

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

export function sleepSummary(b: Baby) {
  let night = toMin(b.sleep.wake) - toMin(b.sleep.bedtime);
  if (night <= 0) night += 24 * 60;
  const planned = night / 60 + (b.sleep.naps * b.sleep.napLength) / 60;
  const logged = b.growth[b.growth.length - 1]?.sleep;
  const hours = logged ?? planned;
  const recommended = b.ageWeeks < 12 ? 15.5 : b.ageWeeks < 26 ? 14.5 : 13.5;
  const ratio = Math.max(0, Math.min(1.3, hours / recommended));
  return { hours: +hours.toFixed(1), planned: +planned.toFixed(1), recommended, ratio };
}

const temperamentBias: Record<string, Partial<Record<string, number>>> = {
  Calm: { Serene: 18, Dreamy: 10, Playful: -8, Excited: -12 },
  Balanced: { Content: 12, Cheerful: 5 },
  Energetic: { Excited: 18, Playful: 14, Serene: -10, Dreamy: -8 },
  Gentle: { Tender: 16, Cuddly: 14, Serene: 6, Fussy: -6 },
};

/** Scores every mood (0–100) from traits, emotions, temperament and sleep. */
export function computeMoods(b: Baby): { moods: Mood[]; energy: number; sleep: ReturnType<typeof sleepSummary> } {
  const t = b.character.traits;
  const e = b.character.emotions;
  const g = (o: Record<string, number>, k: string) => o[k] ?? 50;
  const sleep = sleepSummary(b);
  const rested = Math.min(1, sleep.ratio); // 0..1
  const tired = 1 - rested; // 0..1
  const over = Math.max(0, sleep.ratio - 1.1) * 100;
  const energy = Math.round(Math.max(0, Math.min(100, rested * 70 + g(t, "Playfulness") * 0.2 + g(t, "Curiosity") * 0.1 - over)));

  const raw: Array<Omit<Mood, "score"> & { s: number }> = [
    { name: "Cheerful", emoji: "😊", description: "Smiling and bubbly, happy to see you.", s: g(e, "Joy") * 0.6 + g(t, "Sociability") * 0.3 + rested * 25 - tired * 30 },
    { name: "Playful", emoji: "🧸", description: "Wants games, peekaboo and wiggles.", s: g(t, "Playfulness") * 0.6 + g(e, "Joy") * 0.2 + energy * 0.3 - tired * 35 },
    { name: "Curious", emoji: "🔍", description: "Watching everything, reaching for new things.", s: g(t, "Curiosity") * 0.7 + energy * 0.25 - tired * 25 },
    { name: "Excited", emoji: "🤩", description: "Kicking, squealing, full of energy.", s: g(e, "Expressiveness") * 0.4 + g(t, "Playfulness") * 0.3 + energy * 0.3 - g(t, "Calmness") * 0.2 },
    { name: "Serene", emoji: "😌", description: "Peaceful and relaxed, easy to settle.", s: g(t, "Calmness") * 0.7 + rested * 30 - g(e, "Expressiveness") * 0.15 },
    { name: "Content", emoji: "🙂", description: "Calm, comfortable and satisfied.", s: 40 + rested * 30 - Math.abs(g(e, "Joy") - 60) * 0.2 },
    { name: "Tender", emoji: "🥹", description: "Soft and affectionate, mirrors your feelings.", s: g(e, "Empathy") * 0.5 + g(e, "Sensitivity") * 0.4 },
    { name: "Cuddly", emoji: "🤗", description: "Wants to be held close and snuggled.", s: g(e, "Empathy") * 0.4 + g(t, "Sociability") * 0.3 + tired * 25 },
    { name: "Chatty", emoji: "🗣️", description: "Cooing and babbling non-stop.", s: g(e, "Expressiveness") * 0.5 + g(t, "Sociability") * 0.4 + rested * 10 },
    { name: "Shy", emoji: "🙈", description: "A bit reserved, hides behind you.", s: (100 - g(t, "Sociability")) * 0.6 + g(e, "Sensitivity") * 0.3 },
    { name: "Dreamy", emoji: "💭", description: "Drifting, slow blinks, ready for a nap.", s: tired * 70 + g(t, "Calmness") * 0.3 },
    { name: "Sleepy", emoji: "😴", description: "Yawning and rubbing eyes — needs rest.", s: tired * 110 },
    { name: "Fussy", emoji: "😣", description: "Restless and easily upset.", s: tired * 60 + g(e, "Sensitivity") * 0.4 - g(t, "Calmness") * 0.3 + over * 0.5 },
    { name: "Cranky", emoji: "😠", description: "Overtired and grumpy, needs soothing.", s: tired * 80 + g(e, "Expressiveness") * 0.3 - g(t, "Calmness") * 0.4 - 15 },
  ];

  const bias = temperamentBias[b.character.temperament] ?? {};
  const moods = raw
    .map(({ s, ...m }) => ({ ...m, score: Math.round(Math.max(0, Math.min(100, s + (bias[m.name] ?? 0)))) }))
    .sort((a, z) => z.score - a.score);
  return { moods, energy, sleep };
}
