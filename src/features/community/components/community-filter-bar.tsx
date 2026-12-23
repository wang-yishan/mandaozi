"use client";

import { Search } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import type { CommunityFocus } from "../types/community";
import { communityFocusValues } from "../types/community";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  focus: CommunityFocus | "all";
  onFocusChange: (value: CommunityFocus | "all") => void;
  searchPlaceholder: string;
  searchLabel: string;
};

export function CommunityFilterBar({
  search,
  onSearchChange,
  focus,
  onFocusChange,
  searchPlaceholder,
  searchLabel,
}: Props) {
  const t = useTranslation("community");

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
      <label className="flex items-center gap-2 h-11 px-3 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
        <Search size={16} className="text-[var(--muted)]" />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="flex-1 bg-transparent outline-none text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
          aria-label={searchLabel}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onFocusChange("all")}
          className={`min-h-[34px] px-3 rounded-full text-xs font-bold border transition ${
            focus === "all"
              ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
              : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
          }`}
        >
          {t("allTopics")}
        </button>
        {communityFocusValues.map((f) => {
          const active = focus === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => onFocusChange(f)}
              className={`min-h-[34px] px-3 rounded-full text-xs font-bold border transition ${
                active
                  ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                  : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
              }`}
            >
              {t(`focus.${f}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
