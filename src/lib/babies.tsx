import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import baby1 from "@/assets/baby-1.png";
import baby2 from "@/assets/baby-2.png";

export type Baby = {
  id: string;
  name: string;
  image: string;
  model: number;
  deviceId?: string;
  ageWeeks: number;
  growth: { week: number; height: number; weight: number; words: number }[];
  sleep: { bedtime: string; wake: string; naps: number; napLength: number; adaptive: boolean; whiteNoise: boolean };
  character: { traits: Record<string, number>; emotions: Record<string, number>; temperament: string };
};

const images = [baby1, baby2];

function makeBaby(i: number, name: string): Baby {
  // Realistic infant curves (WHO-like medians) with small deterministic variation per baby
  const seed = (n: number) => Math.sin(n * 12.9898 + i * 78.233) * 0.5;
  const growth = Array.from({ length: 12 }, (_, w) => {
    const week = w + 1;
    return {
      week,
      height: +(49.9 + 4.3 * Math.sqrt(week) * 1.55 - 0.1 * week + seed(week) * 0.6 + (i % 2) * 0.8).toFixed(1),
      weight: +(3.35 + 0.21 * week + seed(week + 3) * 0.12 - (i % 2) * 0.15).toFixed(2),
      words: Math.max(0, Math.round(0.32 * Math.pow(Math.max(0, week - 2), 1.8) + seed(week + 7) * 1.5)),
    };
  });
  return {
    id: crypto.randomUUID?.() ?? String(Date.now() + i),
    name,
    model: i % images.length,
    image: images[i % images.length]!,
    ageWeeks: 12,
    growth,
    sleep: { bedtime: "20:00", wake: "07:00", naps: 2, napLength: 60, adaptive: true, whiteNoise: false },
    character: {
      traits: { Curiosity: 70, Playfulness: 60, Calmness: 50, Sociability: 65 },
      emotions: { Joy: 75, Empathy: 60, Sensitivity: 40, Expressiveness: 55 },
      temperament: "Balanced",
    },
  };
}

export const babyModels = images;

const initial: Baby[] = [{ ...makeBaby(0, "Luma"), id: "luma" }, { ...makeBaby(1, "Pip"), id: "pip" }];

export type NewBaby = {
  name: string;
  model: number;
  temperament: string;
  traits: Record<string, number>;
  deviceId: string;
};

type Ctx = {
  babies: Baby[];
  addBaby: (opts: NewBaby) => Baby;
  updateBaby: (id: string, fn: (b: Baby) => Baby) => void;
};

const BabyContext = createContext<Ctx | null>(null);
const KEY = "ai-babies-v2";

export function BabyProvider({ children }: { children: ReactNode }) {
  const [babies, setBabies] = useState<Baby[]>(initial);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Baby[];
        setBabies(parsed.map((b) => ({ ...b, image: images[b.model ?? 0]! })));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(babies));
  }, [babies]);

  const addBaby = (opts: NewBaby) => {
    const base = makeBaby(babies.length + 2, opts.name);
    const b: Baby = {
      ...base,
      deviceId: opts.deviceId,
      model: opts.model,
      image: images[opts.model]!,
      character: { ...base.character, temperament: opts.temperament, traits: opts.traits },
    };
    setBabies((prev) => [...prev, b]);
    return b;
  };
  const updateBaby = (id: string, fn: (b: Baby) => Baby) =>
    setBabies((prev) => prev.map((b) => (b.id === id ? fn(b) : b)));

  return <BabyContext.Provider value={{ babies, addBaby, updateBaby }}>{children}</BabyContext.Provider>;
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
