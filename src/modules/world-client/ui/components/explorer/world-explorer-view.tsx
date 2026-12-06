"use client";

import { ArrowRight, Compass, Lock, MapPinned, Sparkles } from "lucide-react";
import Link from "next/link";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import type { World } from "../../../types/world";
import { coverGradientToStyle } from "../../../utils/cover-gradient";
import { getWorldProgressPercent } from "../../../utils/progress";
import { worldRoutes } from "../../../utils/routes";
import {
  deriveWorldStatus,
  evaluateWorldUnlock,
} from "../../../utils/world-progression";
import { ProgressBar } from "../shared/progress-bar";
import { WorldStatusBadge } from "../shared/status-badge";

export function WorldExplorerView({
  worlds: initialWorlds,
}: {
  worlds: World[];
}) {
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const worlds = initialWorlds.map((w) => {
    const status = hydrated
      ? deriveWorldStatus(w, progress, initialWorlds)
      : w.status;
    const percent = hydrated ? getWorldProgressPercent(w, progress) : 0;
    return { ...w, resolvedStatus: status, percent };
  });
  const activeWorld =
    worlds.find(
      (w) =>
        w.resolvedStatus === "in_progress" || w.resolvedStatus === "available",
    ) ??
    worlds[0] ??
    null;
  const totalExp = hydrated ? progress.expEarned : 0;

  return (
    <section className="mx-auto max-w-[1100px] space-y-5">
      <div className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_14%,var(--surface)),var(--surface)_55%,#fff7ed)] p-5 sm:p-7">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--primary-soft)] blur-2xl" />
        <div className="relative grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)]/80 px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)] border border-[var(--line)]">
              <Compass size={14} /> World System
            </p>
            <h1 className="mt-3 text-[32px] font-black leading-tight sm:text-[40px]">
              Explore Mandarin through a living world
            </h1>
            <p className="mt-2 max-w-2xl text-[var(--muted)]">
              Travel through worlds, meet NPCs, complete quests, and practice
              Mandarin inside immersive scenarios.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {activeWorld ? (
                <Link
                  href={worldRoutes.world(activeWorld.id)}
                  className="btn-primary !w-auto px-5 inline-flex items-center gap-2"
                >
                  Continue {activeWorld.name} <ArrowRight size={18} />
                </Link>
              ) : null}
              <Link
                href={worldRoutes.progress()}
                className="btn-ghost !w-auto px-5 inline-flex items-center gap-2"
              >
                <MapPinned size={18} /> View Progress
              </Link>
            </div>
          </div>
          <Card className="p-4 min-w-[220px] bg-[var(--surface)]/90 backdrop-blur">
            <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
              Prototype Progress
            </div>
            <div className="mt-2 flex items-center gap-2 text-2xl font-black text-[var(--primary)]">
              <Sparkles size={22} /> {totalExp} EXP
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Earned from completed quests in this prototype.
            </p>
          </Card>
        </div>
      </div>

      <PageSubnav />

      <div className="grid gap-4">
        {worlds.length === 0 ? (
          <Card className="p-6 text-center">
            <div className="text-sm font-bold text-[var(--muted)]">
              Belum ada world yang dipublish.
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              World akan muncul di sini setelah dipublish dari Admin CMS.
            </p>
          </Card>
        ) : null}
        {worlds.map((world) => {
          const locked = world.resolvedStatus === "locked";
          const unlock = hydrated
            ? evaluateWorldUnlock(world, progress, initialWorlds)
            : { unlocked: !locked, requirements: [] };
          return (
            <Card
              key={world.id}
              className={`overflow-hidden p-0 ${locked ? "opacity-[0.88]" : ""}`}
            >
              <div className={`grid gap-0 md:grid-cols-[280px_1fr]`}>
                <div
                  className="relative min-h-[140px] p-5"
                  style={coverGradientToStyle(world.coverGradient)}
                >
                  <div className="text-4xl">{world.icon}</div>
                  <div
                    className="mt-3 text-xs font-black uppercase tracking-[0.12em]"
                    style={{ color: world.coverAccent }}
                  >
                    {world.subtitle}
                  </div>
                  <div className="mt-1 text-2xl font-black text-[var(--ink)]">
                    {world.name}
                  </div>
                  {locked && (
                    <div className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-[var(--surface)]/90 border border-[var(--line)] text-[var(--muted)]">
                      <Lock size={18} />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <WorldStatusBadge status={world.resolvedStatus} />
                      <p className="mt-2 text-sm text-[var(--muted)] max-w-2xl">
                        {world.description}
                      </p>
                    </div>
                    {!locked ? (
                      <Link
                        href={worldRoutes.world(world.id)}
                        className="btn-ghost !min-h-[44px] !w-auto px-4 inline-flex items-center gap-2 shrink-0"
                      >
                        {world.resolvedStatus === "completed"
                          ? "Review World"
                          : "Enter World"}{" "}
                        <ArrowRight size={16} />
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 text-sm font-bold text-[var(--muted)]">
                        <Lock size={15} /> Locked by progression
                      </span>
                    )}
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]">
                      <span>Exploration progress</span>
                      <span>{locked ? "Locked" : `${world.percent}%`}</span>
                    </div>
                    <ProgressBar
                      value={locked ? 0 : world.percent}
                      className="mt-2"
                    />
                  </div>
                  {locked && unlock.requirements.length > 0 ? (
                    <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                      <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
                        Unlock requirements
                      </div>
                      <div className="mt-2 space-y-2">
                        {unlock.requirements.map((r) => (
                          <div
                            key={r.requirement.id}
                            className="flex items-start gap-2 text-sm"
                          >
                            <span
                              className={`mt-0.5 ${r.met ? "text-[var(--success)]" : "text-[var(--muted)]"}`}
                            >
                              {r.met ? "✓" : "○"}
                            </span>
                            <div>
                              <div
                                className={
                                  r.met
                                    ? "text-[var(--ink)]"
                                    : "text-[var(--muted)]"
                                }
                              >
                                {r.label}
                              </div>
                              {typeof r.current === "number" &&
                                typeof r.total === "number" && (
                                  <div className="text-xs text-[var(--muted)]">
                                    {r.current}/{r.total} completed
                                  </div>
                                )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                      <span>
                        <b className="text-[var(--ink)]">
                          {world.regions.length}
                        </b>{" "}
                        regions
                      </span>
                      <span>
                        <b className="text-[var(--ink)]">
                          {world.regions.reduce(
                            (n, r) => n + r.locations.length,
                            0,
                          )}
                        </b>{" "}
                        locations
                      </span>
                      <span>
                        <b className="text-[var(--ink)]">{world.totalExp}</b>{" "}
                        EXP available
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
