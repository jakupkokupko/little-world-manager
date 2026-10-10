import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function ScreenHeader({ title, subtitle, light }: { title: string; subtitle?: string; light?: boolean }) {
  return (
    <header className="flex items-center gap-3 px-5 pt-6 pb-4">
      <Link
        to="/"
        aria-label="Back"
        className={`grid h-10 w-10 place-items-center rounded-full ${light ? "bg-night-foreground/10 text-night-foreground" : "bg-card text-foreground shadow-soft"}`}
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <div>
        <h1 className={`text-2xl font-semibold leading-tight ${light ? "text-night-foreground" : ""}`}>{title}</h1>
        {subtitle && <p className={`text-sm ${light ? "text-night-foreground/70" : "text-muted-foreground"}`}>{subtitle}</p>}
      </div>
    </header>
  );
}

export function Shell({ children, night }: { children: React.ReactNode; night?: boolean }) {
  return (
    <div className={`mx-auto min-h-screen max-w-md pb-10 ${night ? "bg-night-gradient" : "bg-background"}`}>{children}</div>
  );
}
