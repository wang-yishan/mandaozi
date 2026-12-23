"use client";

import {
  filterCommunities,
  sortCommunities,
} from "@mandaozi/business/communities";
import { Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { usePreviewGroups } from "../hooks/use-community";
import type { CommunityFocus } from "../types/community";
import { CommunityFilterBar } from "./community-filter-bar";

export function PreviewGroupsPanel() {
  const t = useTranslation("community");
  const [search, setSearch] = useState("");
  const [focus, setFocus] = useState<CommunityFocus | "all">("all");
  const groupsQuery = usePreviewGroups();

  const groups = useMemo(() => {
    const all = groupsQuery.data ?? [];
    return sortCommunities(filterCommunities(all, { search, focus }));
  }, [groupsQuery.data, search, focus]);

  return (
    <div className="space-y-4">
      <CommunityFilterBar
        search={search}
        onSearchChange={setSearch}
        focus={focus}
        onFocusChange={setFocus}
        searchPlaceholder={t("preview.groupSearchPlaceholder")}
        searchLabel={t("preview.groupSearchPlaceholder")}
      />

      {groupsQuery.isLoading ? (
        <div className="space-y-3">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <div
              key={k}
              className="h-32 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : groupsQuery.isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <p className="text-sm text-[var(--muted)]">
            {t("preview.emptyGroups")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((c) => (
            <article
              key={c.id}
              className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-start gap-3">
                <div
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white font-black"
                  style={{ backgroundColor: c.color }}
                  aria-hidden
                >
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-black text-[var(--ink)]">
                    {c.name}
                  </h3>
                  <p className="text-xs text-[var(--muted)]">#{c.tag}</p>
                  <p className="mt-2 text-sm text-[var(--muted)] line-clamp-2">
                    {c.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {c.focus.slice(0, 3).map((f) => (
                      <span
                        key={f}
                        className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]"
                      >
                        {t(`focus.${f}`)}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                      <Users size={14} />{" "}
                      {t("members", { count: c.memberCount })}
                    </span>
                    <Link
                      href={`/community/${c.id}?tab=Discussions` as any}
                      className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-bold text-[var(--ink)]"
                    >
                      {t("view")}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
