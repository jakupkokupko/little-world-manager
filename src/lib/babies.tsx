import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import baby1 from "@/assets/baby-1.png";
import baby2 from "@/assets/baby-2.png";

export const babyImages = [baby1, baby2];

export type GrowthPoint = { week: number; height: number; weight: number; words: number; sleep: number };
export type Milestone = { id: string; title: string; category: string; date: string; note?: string | undefined };

export type Baby = {
  id: string;
  name: string;
  imageIndex: number;
  deviceId: string;
  ageWeeks: number;
  growth: GrowthPoint[];
  milestones: Milestone[];
  sleep: { bedtime: string; wake: string; naps: number; napLength: number; adaptive: boolean; whiteNoise: boolean; plan?: string | undefined };
  character: { traits: Record<string, number>; emotions: Record<string, number>; temperament: string };
};

export function babyImage(b: Baby) {
  return babyImages[b.imageIndex % babyImages.length]!;
}

/** Deterministic pseudo-random so SSR and client match. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Growth curve roughly following infant median charts, with small per-baby variation. */
export function generateGrowth(weeks: number, seed: number): GrowthPoint[] {
  return Array.from({ length: Math.max(1, weeks) }, (_, i) => {
    const w = i + 1;
    const n = (k: number) => (rand(seed * 100 + w * 7 + k) - 0.5);
    return {
      week: w,
      height: +(49.9 + 4.6 * Math.sqrt(w) - 0.05 * w + n(1) * 0.6).toFixed(1),
      weight: +(3.3 + 0.21 * w - 0.0018 * w * w + n(2) * 0.12).toFixed(2),
      words: Math.max(0, Math.round(w < 3 ? 0 : (w - 2) ** 1.4 + n(3) * 2)),
      sleep: +(16.5 - 0.12 * w + n(4) * 0.8).toFixed(1),
    };
  });
}

const defaultCharacter = () => ({
  traits: { Curiosity: 70, Playfulness: 60, Calmness: 50, Sociability: 65 },
  emotions: { Joy: 75, Empathy: 60, Sensitivity: 40, Expressiveness: 55 },
  temperament: "Balanced",
});

export type NewBabyInput = {
  name: string;
  imageIndex: number;
  deviceId: string;
  ageWeeks: number;
  temperament: string;
  traits?: Record<string, number>;
};

function makeBaby(id: string, input: NewBabyInput, seed: number): Baby {
  const ch = defaultCharacter();
  return {
    id,
    name: input.name,
    imageIndex: input.imageIndex,
    deviceId: input.deviceId,
    ageWeeks: input.ageWeeks,
    growth: generateGrowth(input.ageWeeks, seed),
    milestones: [],
    sleep: { bedtime: "19:30", wake: "06:30", naps: 3, napLength: 60, adaptive: true, whiteNoise: false },
    character: { ...ch, temperament: input.temperament, traits: input.traits ?? ch.traits },
  };
}

const initial: Baby[] = [
  {
    ...makeBaby("luma", { name: "Luma", imageIndex: 0, deviceId: "NB-4F21", ageWeeks: 12, temperament: "Balanced" }, 1),
    milestones: [
      { id: "m1", title: "First smile", category: "Social", date: "2026-08-20" },
      { id: "m2", title: "Recognizes voices", category: "Cognitive", date: "2026-08-02" },
    ],
  },
  makeBaby("pip", { name: "Pip", imageIndex: 1, deviceId: "NB-9A07", ageWeeks: 8, temperament: "Energetic" }, 2),
];

type Ctx = {
  babies: Baby[];
  addBaby: (input: NewBabyInput) => Baby;
  updateBaby: (id: string, fn: (b: Baby) => Baby) => void;
  removeBaby: (id: string) => void;
};

const BabyContext = createContext<Ctx | null>(null);
const KEY = "ai-babies-v2";

export function BabyProvider({ children }: { children: ReactNode }) {
  const [babies, setBabies] = useState<Baby[]>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        setBabies(JSON.parse(raw) as Baby[]);
      } catch {}
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(babies));
  }, [babies, loaded]);

  const addBaby = (input: NewBabyInput) => {
    const b = makeBaby(`b-${Date.now()}`, input, Date.now() % 1000);
    setBabies((prev) => [...prev, b]);
    return b;
  };
  const updateBaby = (id: string, fn: (b: Baby) => Baby) =>
    setBabies((prev) => prev.map((b) => (b.id === id ? fn(b) : b)));
  const removeBaby = (id: string) => setBabies((prev) => prev.filter((b) => b.id !== id));

  return <BabyContext.Provider value={{ babies, addBaby, updateBaby, removeBaby }}>{children}</BabyContext.Provider>;
}

export function useBabies() {
  const c = useContext(BabyContext);
  if (!c) throw new Error("useBabies outside provider");
  return c;
}

export function useBaby(id: string) {
  const { babies, updateBaby } = useBabies();
  const baby = (babies.find((b) => b.id === id) ?? babies[0])!;
  return { baby, update: (fn: (b: Baby) => Baby) => updateBaby(baby.id, fn) };
}
