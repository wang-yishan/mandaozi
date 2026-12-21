"use client";

import { ArrowRight, Lock } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

const LEVELS = [
  { id: "hsk1", href: "/dashboard/prep-test-mastery/hsk/hsk1", available: true },
  { id: "hsk2", href: null, available: false },
  { id: "hsk3", href: null, available: false },
  { id: "hsk4", href: null, available: false },
  { id: "hsk5", href: null, available: false },
  { id: "hsk6", href: null, available: false },
] as const;

const LABEL_KEY: Record<string, string> = {
  hsk1: "prepTestMasteryHsk1",
  hsk2: "prepTestMasteryHsk2",
  hsk3: "prepTestMasteryHsk3",
  hsk4: "prepTestMasteryHsk4",
  hsk5: "prepTestMasteryHsk5",
  hsk6: "prepTestMasteryHsk6",
};

export function HskLevelPage() {
  const t = useTranslation("dashboard");

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <p className="text-sm text-[var(--muted)]">{t("prepTestMastery")}</p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryHsk")}
        </h1>
        <p className="text-[var(--muted)] mt-1">
          {t("prepTestMasteryHskLevelDesc")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const title = t(LABEL_KEY[level.id]);
          const inner = (
            <>
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-black ${
                    level.available
                      ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "bg-[var(--line)]/60 text-[var(--muted)]"
                  }`}
                >
                  {level.id.replace("hsk", "")}
                </div>
                {level.available ? (
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="mt-1 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
                  />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    <Lock size={10} aria-hidden="true" />
                    {t("prepTestMasteryComingSoon")}
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h2 className="text-xl font-black text-[var(--ink)]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {level.available
                    ? t("prepTestMasteryHsk1Desc")
                    : t("prepTestMasteryComingSoon")}
                </p>
              </div>
            </>
          );

          if (level.available && level.href) {
            return (
              <Link
                key={level.id}
                href={level.href}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition hover:border-[var(--primary)] hover:shadow-sm focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
              >
                {inner}
              </Link>
            );
          }

          return (
            <div
              key={level.id}
              aria-disabled="true"
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 opacity-70"
            >
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
