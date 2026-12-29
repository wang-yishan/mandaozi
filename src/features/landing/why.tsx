import { BookOpen, Compass, Flame, Target } from "lucide-react";
import { WHY } from "./data";

const ICONS = [Compass, BookOpen, Flame, Target];
const ICON_COLORS = [
  "var(--red)",
  "var(--gold)",
  "var(--teal)",
  "var(--red-dark)",
];

export function LandingWhy() {
  return (
    <section
      id="kenapa"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <h2 className="font-display text-center text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-tight">
        Kenapa <span className="text-[var(--red)]">Mandaozi</span>?
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-[var(--muted)]">
        Bukan sekadar kumpulan materi — Mandaozi menemanimu dari langkah pertama
        sampai jadi kebiasaan.
      </p>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY.map((w, i) => {
          const Icon = ICONS[i] ?? Compass;
          return (
            <article
              key={w.title}
              className={`group relative overflow-hidden rounded-[26px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_14px_34px_var(--shadow-tint)] transition hover:-translate-y-1.5 ${i % 2 ? "sm:rotate-1" : "sm:-rotate-1"}`}
            >
              <span className="hanzi-display pointer-events-none absolute -right-2 -top-4 text-7xl font-bold text-[var(--red)] opacity-10">
                {w.hanzi}
              </span>
              <span
                className="relative flex h-12 w-12 items-center justify-center rounded-2xl text-white"
                style={{ background: ICON_COLORS[i] }}
              >
                <Icon size={23} />
              </span>
              <h3 className="font-display relative mt-4 text-xl font-bold leading-snug">
                {w.title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {w.text}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
