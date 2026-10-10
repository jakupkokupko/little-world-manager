import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bluetooth, Check, Loader2, Radio } from "lucide-react";
import { babyImages, useBabies } from "@/lib/babies";
import { ScreenHeader, Shell } from "@/components/ScreenHeader";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/pair")({
  head: () => ({
    meta: [
      { title: "Pair Your Device — Nurture AI" },
      { name: "description", content: "Pair a new AI baby device and personalize its name and traits." },
      { property: "og:title", content: "Pair Your Device — Nurture AI" },
      { property: "og:description", content: "Pair a new AI baby device and personalize its name and traits." },
    ],
  }),
  component: Pair,
});

const found = [
  { id: "NB-2C88", label: "Nurture Baby", signal: 3 },
  { id: "NB-71E4", label: "Nurture Baby Mini", signal: 2 },
];
const temperaments = ["Calm", "Balanced", "Energetic", "Gentle"];

function Pair() {
  const nav = useNavigate();
  const { addBaby } = useBabies();
  const [step, setStep] = useState<"scan" | "connecting" | "paired" | "customize">("scan");
  const [scanning, setScanning] = useState(true);
  const [device, setDevice] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [imageIndex, setImageIndex] = useState(0);
  const [ageWeeks, setAgeWeeks] = useState(4);
  const [temperament, setTemperament] = useState("Balanced");
  const [traits, setTraits] = useState({ Curiosity: 60, Playfulness: 60, Calmness: 50, Sociability: 60 });

  useEffect(() => {
    const t = setTimeout(() => setScanning(false), 2200);
    return () => clearTimeout(t);
  }, []);

  const connect = (id: string) => {
    setDevice(id);
    setStep("connecting");
    setTimeout(() => setStep("paired"), 1800);
  };

  const finish = () => {
    addBaby({ name: name.trim() || "Baby", imageIndex, deviceId: device!, ageWeeks, temperament, traits });
    nav({ to: "/" });
  };

  if (step === "customize") {
    return (
      <Shell>
        <ScreenHeader title="Meet your baby" subtitle={`Device ${device}`} />
        <div className="space-y-5 px-5">
          <section className="rounded-3xl bg-card p-5 shadow-soft">
            <label className="text-sm font-medium" htmlFor="name">Name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nova"
              maxLength={20}
              className="mt-2 w-full rounded-xl bg-muted px-4 py-3 font-display text-xl outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="mt-4 text-sm font-medium">Look</p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {babyImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImageIndex(i)}
                  className={`rounded-2xl bg-muted p-2 transition ${imageIndex === i ? "ring-2 ring-primary" : ""}`}
                >
                  <img src={img} alt={`Look ${i + 1}`} width={1024} height={1024} className="mx-auto h-24 w-24 object-contain" />
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-card p-5 shadow-soft">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium">Developmental age</span>
              <span className="text-muted-foreground">{ageWeeks} weeks</span>
            </div>
            <Slider min={1} max={24} step={1} value={[ageWeeks]} onValueChange={([v]) => setAgeWeeks(v ?? 1)} />
            <p className="mt-4 mb-2 text-sm font-medium">Temperament</p>
            <div className="grid grid-cols-2 gap-2">
              {temperaments.map((t) => (
                <button
                  key={t}
                  onClick={() => setTemperament(t)}
                  className={`rounded-xl py-2.5 text-sm font-medium transition ${temperament === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-5 rounded-3xl bg-card p-5 shadow-soft">
            <h2 className="text-lg font-semibold">Traits</h2>
            {Object.entries(traits).map(([k, v]) => (
              <div key={k}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium">{k}</span>
                  <span className="text-muted-foreground">{v}%</span>
                </div>
                <Slider min={0} max={100} step={5} value={[v]} onValueChange={([n]) => setTraits((t) => ({ ...t, [k]: n ?? 0 }))} />
              </div>
            ))}
          </section>

          <button onClick={finish} className="w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground shadow-soft active:scale-[0.98]">
            Welcome {name.trim() || "baby"} home
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <ScreenHeader title="Pair your device" subtitle="Turn on your baby and hold it close" />
      <div className="relative mx-5 grid h-64 place-items-center">
        <span className="absolute h-56 w-56 animate-ping rounded-full bg-primary/10" />
        <span className="absolute h-40 w-40 rounded-full bg-primary/15" />
        <span className="relative grid h-24 w-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft">
          {step === "paired" ? <Check className="h-10 w-10" /> : step === "connecting" ? <Loader2 className="h-10 w-10 animate-spin" /> : <Bluetooth className="h-10 w-10" />}
        </span>
      </div>

      {step === "scan" && (
        <section className="mx-5 rounded-3xl bg-card p-5 shadow-soft">
          <p className="mb-3 text-sm font-medium text-muted-foreground">{scanning ? "Searching for nearby devices…" : "Devices found"}</p>
          {scanning ? (
            <div className="space-y-2">
              {[0, 1].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-muted" />)}
            </div>
          ) : (
            <ul className="space-y-2">
              {found.map((d) => (
                <li key={d.id}>
                  <button onClick={() => connect(d.id)} className="flex w-full items-center gap-3 rounded-2xl bg-muted p-3 text-left active:scale-[0.98]">
                    <Radio className="h-5 w-5 text-primary" />
                    <span className="flex-1">
                      <span className="block font-medium">{d.label}</span>
                      <span className="block text-xs text-muted-foreground">{d.id}</span>
                    </span>
                    <span className="text-sm font-medium text-primary">Pair</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {step === "connecting" && <p className="text-center text-muted-foreground">Connecting to {device}…</p>}

      {step === "paired" && (
        <div className="px-5 text-center">
          <h2 className="text-2xl font-semibold">Paired successfully</h2>
          <p className="mt-1 text-muted-foreground">Now let's personalize your baby.</p>
          <button onClick={() => setStep("customize")} className="mt-6 w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground shadow-soft">
            Customize
          </button>
        </div>
      )}
    </Shell>
  );
}
