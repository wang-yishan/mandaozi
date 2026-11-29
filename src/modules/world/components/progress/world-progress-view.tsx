"use client";

import { ArrowRight, CheckCircle2, Lock, MapPinned } from "lucide-react";
import Link from "next/link";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import { MOCK_WORLDS } from "../../mock/worlds";
import {
  getLocationProgressPercent,
  getWorldProgressPercent,
  resolveLocationStatus,
  resolveQuestStatus,
  resolveWorldStatus,
} from "../../utils/progress";
import { worldRoutes } from "../../utils/routes";
import { ProgressBar } from "../shared/progress-bar";
import { WorldStatusBadge } from "../shared/status-badge";

export function WorldProgressView() {
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const totalExp = hydrated ? progress.expEarned : 0;

  return (
    <section className="mx-auto max-w-[1100px] space-y-5">
      <div>
        <h1 className="text-[30px] font-black flex items-center gap-2">
          <MapPinned className="text-[var(--primary)]" /> World Progress
        </h1>
        <p className="text-[var(--muted)] mt-1">
          Track your exploration across worlds, locations, and quests.
        </p>
      </div>
      <PageSubnav />

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">
              Prototype total
            </div>
            <div className="mt-1 text-3xl font-black text-[var(--primary)]">
              {totalExp} EXP
            </div>
            <p className="text-sm text-[var(--muted)]">
              Earned by completing quests in the World prototype.
            </p>
          </div>
          <Link
            href={worldRoutes.explorer()}
            className="btn-ghost !w-auto px-4 inline-flex items-center gap-2"
          >
            Open Explorer <ArrowRight size={16} />
          </Link>
        </div>
      </Card>

      <div className="space-y-4">
        {MOCK_WORLDS.map((world) => {
          const wStatus = hydrated
            ? resolveWorldStatus(world, progress)
            : world.status;
          const wPct = hydrated ? getWorldProgressPercent(world, progress) : 0;
          const locations = world.regions.flatMap((r) => r.locations);
          return (
            <Card key={world.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-2xl">{world.icon}</span>
                    <h2 className="text-xl font-black">{world.name}</h2>
                    <WorldStatusBadge status={wStatus} />
                  </div>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {world.subtitle}
                  </p>
                </div>
                <div className="text-sm font-black text-[var(--primary)]">
                  {wPct}%
                </div>
              </div>
              <div className="mt-3">
                <ProgressBar value={wPct} />
              </div>

              {locations.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  Locations will appear when this world is unlocked.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {locations.map((loc) => {
                    const lStatus = hydrated
                      ? resolveLocationStatus(loc, progress)
                      : loc.status;
                    const lPct = hydrated
                      ? getLocationProgressPercent(loc, progress)
                      : 0;
                    return (
                      <div
                        key={loc.id}
                        className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{loc.sceneEmoji}</span>
                            <div>
                              <div className="font-bold text-[var(--ink)]">
                                {loc.name}
                              </div>
                              <div className="text-xs text-[var(--muted)]">
                                {lPct}% · {loc.quests.length} quests
                              </div>
                            </div>
                          </div>
                          <WorldStatusBadge status={lStatus} />
                        </div>
                        <div className="mt-2">
                          <ProgressBar value={lPct} />
                        </div>
                        <div className="mt-3 grid gap-2">
                          {loc.quests.map((q) => {
                            const qStatus = hydrated
                              ? resolveQuestStatus(q, progress)
                              : q.status;
                            const done = qStatus === "completed";
                            const locked = qStatus === "locked";
                            return (
                              <div
                                key={q.id}
                                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm border border-[var(--line)]"
                              >
                                <span className="font-medium text-[var(--ink)]">
                                  {q.title}
                                </span>
                                {done ? (
                                  <span className="inline-flex items-center gap-1 text-[var(--success)] font-bold">
                                    <CheckCircle2 size={14} /> Done
                                  </span>
                                ) : locked ? (
                                  <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                                    <Lock size={14} /> Locked
                                  </span>
                                ) : (
                                  <span className="text-[var(--muted)]">
                                    {qStatus === "in_progress"
                                      ? "In progress"
                                      : "Available"}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
