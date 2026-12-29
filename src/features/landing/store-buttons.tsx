"use client";

import { Apple, Play } from "lucide-react";
import { useState } from "react";

export function LandingStoreButtons({ center = true }: { center?: boolean }) {
  const [showNote, setShowNote] = useState(false);
  const stores = [
    { icon: Play, top: "Segera hadir di", name: "Google Play" },
    { icon: Apple, top: "Unduh di", name: "App Store" },
  ] as const;

  return (
    <div>
      <div
        className={`grid grid-cols-1 gap-x-3 gap-y-4 min-[560px]:grid-cols-2 ${center ? "mx-auto w-full max-w-md" : "w-full max-w-md"}`}
      >
        {stores.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setShowNote(true)}
            aria-label={`${s.name} — segera hadir`}
            className="relative flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-[var(--line)] bg-[var(--store-bg)] px-5 py-3 text-left text-white shadow-[0_14px_30px_var(--shadow-tint)] transition hover:-translate-y-0.5"
          >
            <s.icon size={26} fill="currentColor" className="shrink-0" />
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-wide text-white/70">
                {s.top}
              </span>
              <span className="font-display block text-lg font-extrabold leading-tight">
                {s.name}
              </span>
            </span>
            <span className="absolute -right-2 -top-2.5 rotate-3 rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[var(--gold-on)] shadow">
              Coming soon
            </span>
          </button>
        ))}
      </div>
      {showNote && (
        <p
          className={`animate-ref-pop mt-4 max-w-md rounded-2xl border-2 border-dashed border-[var(--gold)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--muted)] ${center ? "mx-auto text-center" : ""}`}
        >
          Aplikasi Mandaozi lagi disiapkan.{" "}
          <a
            href="#newsletter"
            className="font-extrabold text-[var(--red)] underline"
          >
            Daftar email
          </a>{" "}
          biar jadi yang pertama tahu saat rilis!
        </p>
      )}
    </div>
  );
}
