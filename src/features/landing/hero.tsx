"use client";

import { ArrowRight, Flame, Smartphone, Sparkles } from "lucide-react";
import { useState } from "react";
import { Cloud, Lantern, Pagoda, Waves } from "@/components/theme";
import { useAppSession } from "@/features/auth/client/session-query";
import { Link } from "@/i18n/navigation";
import { useLearnerStore } from "@/store/learner-store";
import { TRACKS, type Track } from "./data";
import { LandingStoreButtons } from "./store-buttons";

function clampPct(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function LandingHero() {
  const [track, setTrack] = useState(0);
  const { data: session } = useAppSession();
  const streakDays = useLearnerStore((s) => s.streakDays);
  const xp = useLearnerStore((s) => s.xp);
  const wordsMastered = useLearnerStore((s) => s.wordsMastered);
  const lessonsCompleted = useLearnerStore((s) => s.lessonsCompleted);

  const signedIn = Boolean(session?.user?.id);
  const streak = signedIn ? streakDays : 7;
  const pct = signedIn ? clampPct(xp % 100) : 68;

  const tracks: Track[] = signedIn
    ? [
        { ...TRACKS[0], pct: clampPct((wordsMastered / 150) * 100) },
        { ...TRACKS[1], pct: clampPct((lessonsCompleted / 30) * 100) },
        { ...TRACKS[2], pct: clampPct((xp / 2000) * 100) },
      ]
    : TRACKS;

  const active = tracks[track] ?? tracks[0];

  return (
    <section id="atas" className="relative overflow-hidden">
      <span
        className="hanzi-display pointer-events-none absolute right-0 top-16 select-none text-[11rem] font-bold leading-none text-[var(--red)] opacity-[0.06] sm:text-[20rem]"
        aria-hidden="true"
      >
        学
      </span>
      <span
        className="hanzi-display pointer-events-none absolute left-0 bottom-24 select-none text-[8rem] font-bold leading-none text-[var(--gold)] opacity-[0.08] sm:text-[15rem]"
        aria-hidden="true"
      >
        中文
      </span>
      <Pagoda className="pointer-events-none absolute -right-6 bottom-10 w-36 opacity-[0.10] sm:right-10 sm:w-52" />
      <Pagoda className="pointer-events-none absolute -left-10 bottom-16 hidden w-32 opacity-[0.07] lg:block" />
      <div className="pointer-events-none absolute left-3 top-0 sm:left-10">
        <Lantern />
      </div>
      <div className="pointer-events-none absolute right-3 top-0 sm:right-10">
        <Lantern delay="1.2s" />
      </div>
      <div className="pointer-events-none absolute left-[22%] top-0 hidden md:block">
        <Lantern small delay=".6s" />
      </div>
      <div className="pointer-events-none absolute right-[22%] top-0 hidden md:block">
        <Lantern small delay="1.8s" />
      </div>
      <Cloud className="animate-ref-floaty pointer-events-none absolute left-[8%] top-36 w-28 opacity-80" />
      <Cloud
        className="animate-ref-floaty pointer-events-none absolute right-[7%] top-52 w-24 opacity-70"
        style={{ animationDelay: "1.4s" }}
      />

      <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-24">
        <span className="inline-flex -rotate-2 items-center gap-2 rounded-full border-2 border-dashed border-[var(--gold)] bg-[var(--surface)] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--gold-ink)] sm:text-sm">
          <Sparkles size={15} /> Platform belajar Mandarin
        </span>
        <h1 className="font-display mt-6 text-[clamp(2.6rem,9vw,5.4rem)] font-extrabold leading-[1.02] tracking-tight">
          Belajar{" "}
          <span className="relative inline-block whitespace-nowrap text-[var(--red)]">
            Mandarin
            <svg
              viewBox="0 0 300 22"
              className="absolute -bottom-2 left-0 w-full"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <path
                d="M4 16 Q150 2 296 12"
                fill="none"
                stroke="var(--gold)"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <br />
          Lebih Terarah
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
          Pahami materinya, berlatih dengan fokus, dan lihat progresmu secara
          jelas — dari hanzi pertama sampai berani ngobrol.{" "}
          <span className="hanzi-display font-bold text-[var(--ink)]">
            加油！
          </span>
        </p>
        <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:items-center min-[560px]:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white shadow-[0_14px_30px_var(--shadow-tint)] transition hover:-translate-y-0.5"
          >
            Mulai belajar lewat web <ArrowRight size={18} />
          </Link>
          <a
            href="#kenapa"
            className="inline-flex items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-7 py-3.5 font-extrabold transition hover:border-[var(--gold)]"
          >
            Kenapa Mandaozi?
          </a>
        </div>
        <div className="mt-7">
          <LandingStoreButtons />
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--muted)]">
          <Smartphone size={16} className="text-[var(--gold-ink)]" />
          Sementara itu, mulai belajar dari web saja.
        </p>

        <div className="relative mx-auto mt-12 max-w-2xl rotate-[-1deg] rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-[0_24px_50px_var(--shadow-tint)] sm:p-6">
          <span className="absolute -top-3.5 right-6 rotate-3 rounded-full bg-[var(--gold)] px-3.5 py-1 text-xs font-extrabold text-[var(--gold-on)]">
            <span className="hanzi-display">今天</span> · hari ini
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--red)] text-white">
                <Flame size={24} />
              </span>
              <span>
                <span className="font-display block text-2xl font-extrabold leading-none">
                  {streak} day streak
                </span>
                <span className="text-xs font-bold text-[var(--muted)]">
                  seminggu tanpa putus!
                </span>
              </span>
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span>Daily Progress</span>
                <span className="text-[var(--red)]">{pct}%</span>
              </div>
              <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-[var(--surface2)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(
                  (d, i) => (
                    <span
                      key={d}
                      className={`flex-1 rounded-md py-0.5 text-center text-[10px] font-extrabold ${
                        i < 5
                          ? "bg-[var(--teal)] text-white"
                          : i === 5
                            ? "bg-[var(--gold)] text-[var(--gold-on)]"
                            : "bg-[var(--surface2)] text-[var(--muted)]"
                      }`}
                    >
                      {d}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {tracks.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setTrack(i)}
                className={`rounded-2xl border-2 p-3 text-left transition ${track === i ? "border-[var(--gold)] bg-[var(--surface2)]" : "border-[var(--line)] hover:border-[var(--gold)]"}`}
              >
                <span className="flex items-center justify-between">
                  <span
                    className="hanzi-display text-lg font-bold"
                    style={{ color: t.color }}
                  >
                    {t.hanzi}
                  </span>
                  <span
                    className="text-xs font-extrabold"
                    style={{ color: t.color }}
                  >
                    {t.pct}%
                  </span>
                </span>
                <span className="mt-0.5 block text-[13px] font-extrabold leading-tight">
                  {t.name}
                </span>
                <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[var(--bg2)]">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${t.pct}%`, background: t.color }}
                  />
                </span>
              </button>
            ))}
          </div>
          <p
            key={track}
            className="animate-ref-pop mt-3 text-sm font-semibold text-[var(--muted)]"
          >
            <span className="font-extrabold text-[var(--ink)]">
              {active.name}:
            </span>{" "}
            {active.desc}
          </p>
        </div>
      </div>
      <Waves />
    </section>
  );
}
