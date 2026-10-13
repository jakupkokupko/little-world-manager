import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, TrendingUp, Moon, Heart, ChevronRight } from "lucide-react";
import { useBabies, babyImage } from "@/lib/babies";
import { Shell } from "@/components/ScreenHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

const SELECTED_KEY = "ai-baby-selected";

function Home() {
  const { babies, removeBaby } = useBabies();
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

  // Restore the last selected baby when returning to this screen.
  useEffect(() => {
    const saved = localStorage.getItem(SELECTED_KEY);
    if (!saved) return;
    const i = babies.findIndex((b) => b.id === saved);
    if (i > 0) {
      setIndex(i);
      const el = scroller.current;
      if (el) el.scrollTo({ left: i * el.clientWidth });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [babies]);

  useEffect(() => {
    const current = babies[index];
    if (current) localStorage.setItem(SELECTED_KEY, current.id);
  }, [index, babies]);

  const [confirmOpen, setConfirmOpen] = useState(false);

  if (babies.length === 0) {
    return (
      <Shell>
        <header className="px-5 pt-6">
          <p className="text-sm text-muted-foreground">Good morning</p>
          <h1 className="text-3xl font-semibold">Your Baibies</h1>
        </header>
        <div className="mt-24 flex flex-col items-center gap-5 px-8 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-card shadow-soft">
            <Plus className="h-8 w-8 text-primary" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold">No babies yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Pair a Baiby device to start caring for your first AI baby.
            </p>
          </div>
          <Link
            to="/pair"
            className="mt-1 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft transition-transform active:scale-95"
          >
            <Plus className="h-5 w-5" />
            Pair a device
          </Link>
        </div>
      </Shell>
    );
  }

  const baby = babies[Math.min(index, babies.length - 1)]!;

  const removeCurrent = () => {
    const next = Math.max(0, Math.min(index, babies.length - 2));
    removeBaby(baby.id);
    setConfirmOpen(false);
    setIndex(next);
    setTimeout(() => {
      const el = scroller.current;
      if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, 0);
  };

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
          <h1 className="text-3xl font-semibold">Your Baibies</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            aria-label={`Remove ${baby.name}`}
            className="grid h-12 w-12 place-items-center rounded-full bg-card text-muted-foreground shadow-soft transition-colors hover:text-destructive active:scale-95"
          >
            <Trash2 className="h-5 w-5" />
          </button>
          <Link
            to="/pair"
            aria-label="Pair a new baby"
            className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft transition-transform active:scale-95"
          >
            <Plus className="h-6 w-6" />
          </Link>
        </div>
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

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="max-w-sm rounded-3xl bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center">Remove {baby.name}?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Their growth stats, milestones and personality settings will be deleted from this
              device. You can pair the device again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center sm:space-x-3">
            <AlertDialogCancel className="mt-0 rounded-full">Keep</AlertDialogCancel>
            <AlertDialogAction
              onClick={removeCurrent}
              className="mt-0 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Shell>
  );
}
