"use client";

import {
  ArrowRight,
  BookOpen,
  Headphones,
  PenLine,
  Timer,
} from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

const OPTIONS = [
  {
    id: "writing",
    titleKey: "prepTestMasteryWriting",
    descriptionKey: "prepTestMasteryWritingDesc",
    href: "/dashboard/prep-test-mastery/hsk/hsk1/writing",
    icon: PenLine,
  },
  {
    id: "listening",
    titleKey: "prepTestMasteryListening",
    descriptionKey: "prepTestMasteryListeningDesc",
    href: "/dashboard/prep-test-mastery/hsk/hsk1/listening",
    icon: Headphones,
  },
  {
    id: "reading",
    titleKey: "prepTestMasteryReading",
    descriptionKey: "prepTestMasteryReadingDesc",
    href: "/dashboard/prep-test-mastery/hsk/hsk1/reading",
    icon: BookOpen,
  },
  {
    id: "test-simulation",
    titleKey: "prepTestMasteryTestSimulation",
    descriptionKey: "prepTestMasteryTestSimulationDesc",
    href: "/dashboard/prep-test-mastery/hsk/hsk1/test-simulation",
    icon: Timer,
  },
] as const;

export function Hsk1HubPage() {
  const t = useTranslation("dashboard");

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <p className="text-sm text-[var(--muted)]">
          {t("prepTestMastery")} · {t("prepTestMasteryHsk")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryHsk1")}
        </h1>
        <p className="text-[var(--muted)] mt-1">
          {t("prepTestMasteryHsk1HubDesc")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <Link
              key={option.id}
              href={option.href}
              className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition hover:border-[var(--primary)] hover:shadow-sm focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="mt-1 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
                />
              </div>

              <div className="mt-4">
                <h2 className="text-xl font-black text-[var(--ink)]">
                  {t(option.titleKey)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {t(option.descriptionKey)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
