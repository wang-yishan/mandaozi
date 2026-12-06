"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateWorldGeneralAdminAction } from "@/modules/world-management/server/actions";
import type { CmsQuest, CmsWorld } from "@/modules/world-management/types/cms";

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm font-mono text-xs";

export function RewardsEditor({
  world,
  quests,
}: {
  world: CmsWorld;
  quests: CmsQuest[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [unlockJson, setUnlockJson] = useState(
    JSON.stringify(world.unlockRequirements ?? [], null, 2),
  );
  const [completionJson, setCompletionJson] = useState(
    JSON.stringify(world.completionRequirements ?? [], null, 2),
  );

  const save = () => {
    setMsg(null);
    startTransition(async () => {
      try {
        const unlockRequirements = JSON.parse(unlockJson || "[]");
        const completionRequirements = JSON.parse(completionJson || "[]");
        await updateWorldGeneralAdminAction(world.id, {
          name: world.name,
          slug: world.slug,
          subtitle: world.subtitle,
          theme: world.theme,
          description: world.description,
          coverGradient: world.coverGradient,
          coverAccent: world.coverAccent,
          icon: world.icon,
          mapImageUrl: world.mapImageUrl ?? null,
          order: world.order,
          totalExp: world.totalExp,
          unlockRequirements,
          completionRequirements,
        });
        setMsg("Rewards & requirements saved.");
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Save failed");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span className="font-semibold">
              World Unlock Requirements (JSON)
            </span>
            <textarea
              className={`${inputCls} min-h-[220px]`}
              value={unlockJson}
              onChange={(e) => setUnlockJson(e.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-semibold">
              World Completion Requirements (JSON)
            </span>
            <textarea
              className={`${inputCls} min-h-[220px]`}
              value={completionJson}
              onChange={(e) => setCompletionJson(e.target.value)}
            />
          </label>
        </div>
        {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save Requirements"}
        </button>
      </div>
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h3 className="text-lg font-bold">Quest Rewards</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Reward dikonfigurasi per quest. Ringkasan di bawah ini read-only.
        </p>
        <div className="mt-4 space-y-2">
          {quests.map((q) => (
            <div
              key={q.id}
              className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
            >
              <div>
                <p className="font-semibold">{q.title}</p>
                <p className="text-xs text-[var(--muted)]">{q.type}</p>
              </div>
              <div className="text-right text-xs text-[var(--muted)]">
                <p className="font-bold text-[var(--ink)]">
                  {q.reward.exp} EXP
                </p>
                {q.reward.badge && <p>Badge: {q.reward.badge}</p>}
              </div>
            </div>
          ))}
          {quests.length === 0 && (
            <p className="text-sm text-[var(--muted)]">Belum ada quest.</p>
          )}
        </div>
      </div>
    </div>
  );
}
