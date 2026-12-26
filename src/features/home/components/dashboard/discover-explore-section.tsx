"use client";

import type { DiscoverItem } from "@mandaozi/business/home-dashboard";
import {
  BookA,
  ChevronRight,
  Compass,
  Globe2,
  Mic2,
  Music2,
  PenTool,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

interface DiscoverExploreSectionProps {
  items: DiscoverItem[];
}

const ICONS = {
  hanzi: BookA,
  pronunciation: Mic2,
  music: Music2,
  writing: PenTool,
  vocabulary: Compass,
  culture: Globe2,
} as const;

const MOBILE_PREVIEW_COUNT = 3;

export function DiscoverExploreSection({ items }: DiscoverExploreSectionProps) {
  const t = useTranslation("dashboard");
  const [showAll, setShowAll] = useState(false);
  const mobileItems = showAll ? items : items.slice(0, MOBILE_PREVIEW_COUNT);
  const hasMore = items.length > MOBILE_PREVIEW_COUNT;

  return (
    <section
      aria-labelledby="discover-explore-title"
      className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--muted)]">
            {t("discoverExplore")}
          </p>
          <h2
            id="discover-explore-title"
            className="mt-1 text-xl font-black text-[var(--ink)]"
          >
            {t("expandLearning")}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("recommendedForYou")}
          </p>
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-bold text-[var(--primary)] transition hover:bg-[var(--primary-soft)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] lg:hidden"
            aria-expanded={showAll}
            aria-controls="discover-mobile-list"
          >
            {showAll ? t("showLess") : t("seeAll")}
          </button>
        )}
      </div>

      <div id="discover-mobile-list" className="mt-4 space-y-2 lg:hidden">
        {mobileItems.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-3 py-3 transition hover:border-[color:color-mix(in_srgb,var(--primary)_25%,var(--line))] hover:bg-[color:color-mix(in_srgb,var(--primary-soft)_45%,var(--surface))] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--primary)] border border-[var(--line)]">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-black text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="truncate text-xs leading-5 text-[var(--muted)]">
                  {item.description}
                </p>
              </div>
              <ChevronRight
                size={16}
                className="shrink-0 text-[var(--muted)]"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>

      <div className="mt-5 hidden grid-cols-2 gap-3 md:grid-cols-3 lg:grid xl:grid-cols-3">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group flex min-h-[132px] flex-col rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 transition hover:border-[color:color-mix(in_srgb,var(--primary)_25%,var(--line))] hover:bg-[color:color-mix(in_srgb,var(--primary-soft)_45%,var(--surface))] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface)] text-[var(--primary)] border border-[var(--line)] group-hover:border-[color:color-mix(in_srgb,var(--primary)_20%,var(--line))]">
                <Icon size={20} />
              </span>
              <h3 className="mt-3 text-sm font-black text-[var(--ink)]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {item.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
