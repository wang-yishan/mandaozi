"use client";

import {
  filterCommunities,
  sortCommunities,
} from "@mandaozi/business/communities";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { CommunityFilterBar } from "../components/community-filter-bar";
import {
  useCommunities,
  useJoinCommunity,
  useLeaveCommunity,
} from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";
import type { CommunityFocus } from "../types/community";
import { CommunityCard } from "./community-card";

export function CommunityDirectory() {
  const t = useTranslation("community");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [focus, setFocus] = useState<CommunityFocus | "all">("all");

  const { data, isLoading, isError } = useCommunities();
  const communities = useMemo(
    () => sortCommunities(filterCommunities(data ?? [], { search, focus })),
    [data, search, focus],
  );
  const join = useJoinCommunity();
  const leave = useLeaveCommunity();
  const gate = useCommunityAuthGate();
  const busyId =
    (join.isPending ? (join.variables as string | undefined) : undefined) ??
    (leave.isPending ? (leave.variables as string | undefined) : undefined);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            {t("title")}
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
            {t("subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            gate.requireAuth(() => router.push("/community/new" as any))
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white shadow-sm"
        >
          <Plus size={16} />
          {t("create")}
        </button>
      </div>

      <CommunityFilterBar
        search={search}
        onSearchChange={setSearch}
        focus={focus}
        onFocusChange={setFocus}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {["sk-1", "sk-2", "sk-3", "sk-4", "sk-5", "sk-6"].map((k) => (
            <div
              key={k}
              className="h-44 rounded-2xl border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : communities.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <p className="text-base font-bold text-[var(--ink)]">
            {t("emptyTitle")}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("emptyDesc")}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {communities.map((c) => (
            <CommunityCard
              key={c.id}
              community={c}
              busy={busyId === c.id}
              onJoin={(id) =>
                gate.requireAuth(() => {
                  void join.mutateAsync(id);
                })
              }
              onLeave={(id) => {
                void leave.mutateAsync(id);
              }}
            />
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {communities.length} communities
      </p>
    </div>
  );
}
