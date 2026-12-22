"use client";

import { Plus, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { CommunityAccessModal } from "../components/community-access-modal";
import {
  useCommunities,
  useJoinCommunity,
  useLeaveCommunity,
} from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";
import type { CommunityFocus } from "../types/community";
import { communityFocusValues } from "../types/community";
import { CommunityCard } from "./community-card";

export function CommunityDirectory() {
  const t = useTranslation("community");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [focus, setFocus] = useState<CommunityFocus | "all">("all");

  const filter = useMemo(() => ({ search, focus }), [search, focus]);
  const { data, isLoading, isError } = useCommunities(filter);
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

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
        <label className="flex items-center gap-2 h-11 px-3 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
          <Search size={16} className="text-[var(--muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="flex-1 bg-transparent outline-none text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
            aria-label={t("searchPlaceholder")}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFocus("all")}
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
                onClick={() => setFocus(f)}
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

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {["sk-0", "sk-1", "sk-2", "sk-3", "sk-4", "sk-5"].map((k) => (
            <div
              key={k}
              className="h-[220px] rounded-2xl border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : !data || data.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--muted)]">
            <Users className="size-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[var(--ink)]">
            {t("emptyTitle")}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("emptyDesc")}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
              busy={busyId === community.id}
              onJoin={(id) => gate.requireAuth(() => join.mutate(id))}
              onLeave={(id) => gate.requireAuth(() => leave.mutate(id))}
            />
          ))}
        </div>
      )}
      <CommunityAccessModal
        open={gate.modalOpen}
        variant="auth"
        onClose={gate.closeModal}
      />
    </div>
  );
}
