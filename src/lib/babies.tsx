import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import baby1 from "@/assets/baby-1.png";
import baby2 from "@/assets/baby-2.png";

export type Baby = {
  id: string;
  name: string;
  image: string;
  ageWeeks: number;
  growth: { week: number; height: number; weight: number; words: number }[];
  sleep: { bedtime: string; wake: string; naps: number; napLength: number; adaptive: boolean; whiteNoise: boolean };
  character: { traits: Record<string, number>; emotions: Record<string, number>; temperament: string };
};

const images = [baby1, baby2];

function makeBaby(i: number, name: string): Baby {
  const growth = Array.from({ length: 8 }, (_, w) => ({
    week: w + 1,
    height: 50 + w * 1.4 + (i % 2),
    weight: 3.3 + w * 0.22,
    words: Math.max(0, Math.round((w - 2) * 3.5)),
  }));
  return {
    id: crypto.randomUUID?.() ?? String(Date.now() + i),
    name,
    image: images[i % images.length]!,
    ageWeeks: 8,
    growth,
    sleep: { bedtime: "20:00", wake: "07:00", naps: 2, napLength: 60, adaptive: true, whiteNoise: false },
    character: {
      traits: { Curiosity: 70, Playfulness: 60, Calmness: 50, Sociability: 65 },
      emotions: { Joy: 75, Empathy: 60, Sensitivity: 40, Expressiveness: 55 },
      temperament: "Balanced",
    },
  };
}

const initial: Baby[] = [{ ...makeBaby(0, "Luma"), id: "luma" }, { ...makeBaby(1, "Pip"), id: "pip" }];

type Ctx = {
  babies: Baby[];
  addBaby: () => Baby;
  updateBaby: (id: string, fn: (b: Baby) => Baby) => void;
};

const BabyContext = createContext<Ctx | null>(null);
const KEY = "ai-babies-v1";

export function BabyProvider({ children }: { children: ReactNode }) {
  const [babies, setBabies] = useState<Baby[]>(initial);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Baby[];
        setBabies(parsed.map((b, i) => ({ ...b, image: images[i % images.length]! })));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(babies));
  }, [babies]);

  const names = ["Nova", "Kiko", "Bean", "Orbit", "Mochi", "Sunny"];
  const addBaby = () => {
    const b = makeBaby(babies.length, names[babies.length % names.length]!);
    b.ageWeeks = 1;
    b.growth = b.growth.slice(0, 1);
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
