"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { FAQ } from "./data";

export function LandingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 sm:pb-24">
      <h2 className="font-display text-center text-[clamp(2rem,6vw,3rem)] font-extrabold">
        Sering <span className="text-[var(--red)]">ditanyakan</span>
      </h2>
      <div className="mt-10 grid gap-3">
        {FAQ.map((f, i) => {
          const open = openFaq === i;
          return (
            <div
              key={f.q}
              className={`overflow-hidden rounded-2xl border-2 bg-[var(--surface)] shadow-[0_8px_20px_var(--shadow-tint)] transition ${open ? "border-[var(--gold)]" : "border-[var(--line)]"}`}
            >
              <button
                type="button"
                onClick={() => setOpenFaq(open ? null : i)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 px-5 py-4 text-left text-[15px] font-extrabold sm:px-6"
              >
                <span className="flex-1">{f.q}</span>
                <ChevronDown
                  size={19}
                  className={`shrink-0 text-[var(--muted)] transition-transform ${open ? "rotate-180 text-[var(--red)]" : ""}`}
                />
              </button>
              {open && (
                <p className="animate-ref-pop px-5 pb-5 leading-relaxed text-[var(--muted)] sm:px-6">
                  {f.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
