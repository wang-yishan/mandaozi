"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, ScrollText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { listUserQuestsAction } from "@/modules/world-management/server/quest-actions";

type UserQuestItem = {
  id: string;
  questId: string;
  npcId: string | null;
  status: "locked" | "available" | "in_progress" | "completed";
  startedAt: string | null;
  completedAt: string | null;
  xpAwarded: number;
  questTitle: string;
  questType: "main" | "side" | "challenge";
  questDescription: string;
  rewardExp: number;
};

function TypeBadge({ type }: { type: UserQuestItem["questType"] }) {
  const label = type === "main" ? "Main" : "Side";
  const cls =
    type === "main"
      ? "bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/20"
      : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.08em] ${cls}`}
    >
      {label}
    </span>
  );
}

export function UserQuestLog() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["user-quests"],
    queryFn: () => listUserQuestsAction() as Promise<UserQuestItem[]>,
    staleTime: 15_000,
  });

  const items = data ?? [];
  const errorMessage =
    error instanceof Error
      ? error.message === "UNAUTHORIZED"
        ? "Log in to see your quests."
        : "Failed to load quests."
      : null;

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <ScrollText size={18} className="text-[var(--primary)]" />
        <h2 className="text-lg font-black">Quest Log</h2>
        {isLoading && (
          <Loader2 size={14} className="animate-spin text-[var(--muted)]" />
        )}
      </div>

      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

      {!errorMessage && items.length === 0 && !isLoading && (
        <p className="text-sm text-[var(--muted)]">
          No quests accepted yet. Talk to an NPC in a location to receive
          quests.
        </p>
      )}

      <div className="space-y-3">
        {items.map((q) => (
          <div
            key={q.id}
            className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge type={q.questType} />
                  <span
                    className={`text-xs font-bold ${q.status === "completed" ? "text-emerald-600" : "text-[var(--primary)]"}`}
                  >
                    {q.status === "completed" ? "Completed" : "In progress"}
                  </span>
                </div>
                <div className="mt-1 font-bold text-[var(--ink)]">
                  {q.questTitle || q.questId}
                </div>
                {q.questDescription && (
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {q.questDescription}
                  </p>
                )}
              </div>
              <div className="text-right text-xs text-[var(--muted)]">
                <div className="font-semibold text-[var(--ink)]">
                  {q.rewardExp} XP
                </div>
                {q.status === "completed" && (
                  <div className="mt-1 inline-flex items-center gap-1 text-emerald-600">
                    <CheckCircle2 size={12} /> +{q.xpAwarded}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
