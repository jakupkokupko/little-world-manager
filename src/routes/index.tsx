import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Plus, TrendingUp, Moon, Heart, ChevronRight } from "lucide-react";
import { useBabies, babyImage } from "@/lib/babies";
import { Shell } from "@/components/ScreenHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nurture AI — Your AI Babies" },
      { name: "description", content: "Meet, grow and care for your AI babies." },
      { property: "og:title", content: "Nurture AI — Your AI Babies" },
      { property: "og:description", content: "Meet, grow and care for your AI babies." },
    ],
  }),
  component: Home,
});

function Home() {
  const { babies, addBaby } = useBabies();
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const goTo = (i: number) => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const handleAdd = () => {
    addBaby();
    setTimeout(() => goTo(babies.length), 50);
  };

  const baby = babies[Math.min(index, babies.length - 1)]!;

  const actions = [
    { to: "/baby/$id/growth" as const, label: "Growth Statistics", desc: "Height, weight & milestones", icon: TrendingUp, tone: "bg-accent text-accent-foreground" },
    { to: "/baby/$id/sleep" as const, label: "Adaptive Sleep Mode", desc: "Customize sleep cycles", icon: Moon, tone: "bg-night text-night-foreground" },
    { to: "/baby/$id/character" as const, label: "Character & Emotions", desc: "Personality & responses", icon: Heart, tone: "bg-mint text-mint-foreground" },
  ];

  return (
    <Shell>
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <p className="text-sm text-muted-foreground">Good morning</p>
          <h1 className="text-3xl font-semibold">Your babies</h1>
        </div>
        <button
          onClick={handleAdd}
          aria-label="Add new baby"
          className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft transition-transform active:scale-95"
        >
          <Plus className="h-6 w-6" />
        </button>
      </header>

      <div ref={scroller} className="mt-2 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        {babies.map((b) => (
          <div key={b.id} className="relative w-full shrink-0 snap-center px-5">
            <div className="relative grid h-80 place-items-center">
              <div className="absolute inset-0 bg-glow" />
              <img src={babyImage(b)} alt={b.name} width={1024} height={1024} className="relative h-72 w-72 object-contain animate-float" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-2">
        {babies.map((b, i) => (
          <button
            key={b.id}
            aria-label={`Show ${b.name}`}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-2 bg-border"}`}
          />
        ))}
      </div>

      <div className="mt-4 text-center">
        <h2 className="text-3xl font-semibold">{baby.name}</h2>
        <p className="text-sm text-muted-foreground">{baby.ageWeeks} weeks · {baby.character.temperament} temperament</p>
      </div>

      <div className="mt-6 space-y-3 px-5">
        {actions.map((a) => (
          <Link
            key={a.label}
            to={a.to}
            params={{ id: baby.id }}
            className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-soft transition-transform active:scale-[0.98]"
          >
            <span className={`grid h-12 w-12 place-items-center rounded-xl ${a.tone}`}>
              <a.icon className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{a.label}</span>
              <span className="block text-sm text-muted-foreground">{a.desc}</span>
            </span>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </Shell>
  );
}
