"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { LegalSection } from "../types";

export function MobileToc({
  label,
  sections,
}: {
  label: string;
  sections: LegalSection[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        aria-expanded={open}
        aria-controls="legal-mobile-toc"
      >
        <span className="text-sm font-bold text-[var(--ink)]">{label}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-[var(--muted)] transition ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <nav
          id="legal-mobile-toc"
          aria-label={label}
          className="border-t border-[var(--line)] px-4 py-3"
        >
          <ol className="space-y-1">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 rounded-lg px-2 py-2 text-sm text-[var(--muted)] transition hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                >
                  <span className="w-5 shrink-0 font-semibold text-[var(--primary)]">
                    {index + 1}.
                  </span>
                  <span>{section.title.replace(/^\d+\.\s*/, "")}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
