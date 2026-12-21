"use client";

import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

const TRACKS = [
  {
    id: "hsk",
    title: "HSK",
    descriptionKey: "prepTestMasteryHskDesc",
    href: "/dashboard/prep-test-mastery/hsk",
    icon: GraduationCap,
  },
  {
    id: "tocfl",
    title: "TOCFL",
    descriptionKey: "prepTestMasteryTocflDesc",
    href: "/dashboard/prep-test-mastery/tocfl",
    icon: BookOpen,
  },
] as const;

export function PrepTestMasteryPage() {
  const t = useTranslation("dashboard");

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <p className="text-sm text-[var(--muted)]">{t("progress")}</p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMastery")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryDesc")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {TRACKS.map((track) => {
          const Icon = track.icon;
          return (
            <Link
              key={track.id}
              href={track.href}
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
                  {track.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {t(track.descriptionKey)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
