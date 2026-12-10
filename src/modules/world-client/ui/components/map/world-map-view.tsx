"use client";

import { ArrowLeft, ArrowRight, Lock, MapPin, Route } from "lucide-react";
import Link from "next/link";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import type { World } from "../../../types/world";
import { coverGradientToStyle } from "../../../utils/cover-gradient";
import {
  getLocationProgressPercent,
  getWorldProgressPercent,
  resolveLocationStatus,
} from "../../../utils/progress";
import { worldRoutes } from "../../../utils/routes";
import {
  deriveWorldStatus,
  evaluateWorldUnlock,
} from "../../../utils/world-progression";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import { ProgressBar } from "../shared/progress-bar";
import { WorldStatusBadge } from "../shared/status-badge";

export function WorldMapView({
  world,
  allWorlds,
  previewMode = false,
  onSelectLocation,
}: {
  world: World;
  allWorlds: World[];
  previewMode?: boolean;
  onSelectLocation?: (locationId: string) => void;
}) {
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();

  const worldStatus = hydrated
    ? deriveWorldStatus(world, progress, allWorlds)
    : world.status;
  const worldPercent = hydrated ? getWorldProgressPercent(world, progress) : 0;
  const unlock = hydrated
    ? evaluateWorldUnlock(world, progress, allWorlds)
    : null;
  const regions = world.regions;
  const firstLocationId = regions
    .slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((r) =>
      r.locations.slice().sort((a, b) => a.order - b.order),
    )[0]?.id;

  return (
    <section className="mx-auto max-w-[1100px] space-y-5">
      {!previewMode && (
        <Link
          href={worldRoutes.explorer()}
          className="inline-flex items-center gap-1 font-bold text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} /> Back to World Explorer
        </Link>
      )}

      <div
        className="relative overflow-hidden rounded-[28px] border border-[var(--line)] p-5 sm:p-7"
        style={coverGradientToStyle(world.coverGradient)}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p
              className="text-xs font-black uppercase tracking-[0.12em]"
              style={{ color: world.coverAccent }}
            >
              {world.subtitle}
            </p>
            <h1 className="mt-2 flex items-center gap-3 text-[32px] font-black leading-tight">
              <span className="text-4xl">{world.icon}</span> {world.name}
            </h1>
            <p className="mt-2 max-w-2xl text-[var(--muted)]">
              {world.description}
            </p>
            <div className="mt-3">
              <WorldStatusBadge status={worldStatus} />
            </div>
          </div>
          <Card className="p-4 min-w-[220px] bg-[var(--surface)]/90">
            <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
              World Progress
            </div>
            <div className="mt-2 text-2xl font-black text-[var(--primary)]">
              {worldPercent}%
            </div>
            <ProgressBar value={worldPercent} className="mt-2" />
            <div className="mt-2 text-xs text-[var(--muted)]">
              {regions.reduce((n, r) => n + r.locations.length, 0)} locations
              across {regions.length} regions
            </div>
          </Card>
        </div>
      </div>

      <PageSubnav />

      {worldStatus === "locked" && !previewMode ? (
        <Card className="p-6">
          <div className="text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--line)] text-[var(--muted)]">
              <Lock size={24} />
            </div>
            <h2 className="mt-3 text-xl font-black">World Locked</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Complete the required previous world progress to unlock this
              adventure.
            </p>
          </div>
          {unlock?.requirements.length ? (
            <div className="mt-5 max-w-xl mx-auto rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
                Unlock requirements
              </div>
              <div className="mt-3 space-y-2">
                {unlock.requirements.map((r) => (
                  <div
                    key={r.requirement.id}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span
                      className={
                        r.met
                          ? "text-[var(--success)] mt-0.5"
                          : "text-[var(--muted)] mt-0.5"
                      }
                    >
                      {r.met ? "✓" : "○"}
                    </span>
                    <div>
                      <div
                        className={
                          r.met ? "text-[var(--ink)]" : "text-[var(--muted)]"
                        }
                      >
                        {r.label}
                      </div>
                      {typeof r.current === "number" &&
                        typeof r.total === "number" && (
                          <div className="text-xs text-[var(--muted)]">
                            {r.current}/{r.total}
                          </div>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <div className="text-center">
            <Link
              href={worldRoutes.explorer()}
              className="btn-primary mt-5 !w-auto px-5 inline-flex items-center gap-2"
            >
              Back to Explorer <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          {regions.map((region, regionIdx) => (
            <Card key={region.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-black text-[var(--primary)]">
                    <Route size={14} /> Region {regionIdx + 1}
                  </div>
                  <h2 className="mt-2 text-xl font-black">{region.name}</h2>
                  <p className="text-sm text-[var(--muted)]">
                    {region.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {region.locations.map((loc, idx) => {
                  const status = hydrated
                    ? resolveLocationStatus(loc, progress)
                    : loc.status;
                  const effectiveStatus =
                    worldStatus !== "locked" &&
                    loc.id === firstLocationId &&
                    status === "locked"
                      ? "available"
                      : status;
                  const pct = hydrated
                    ? getLocationProgressPercent(loc, progress)
                    : 0;
                  const locked = effectiveStatus === "locked";
                  const content = (
                    <div
                      key={loc.id}
                      className={`group relative flex gap-4 rounded-2xl border p-4 transition ${locked ? "border-[var(--line)] bg-[var(--bg)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[color:color-mix(in_srgb,var(--primary)_35%,var(--line))] hover:shadow-[var(--shadow-sm)]"}`}
                    >
                      <div className="flex flex-col items-center">
                        <div
                          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${locked ? "bg-[var(--line)]" : "bg-[var(--primary-soft)]"}`}
                        >
                          {locked ? (
                            <Lock size={18} className="text-[var(--muted)]" />
                          ) : (
                            <span>{loc.sceneEmoji}</span>
                          )}
                        </div>
                        {idx < region.locations.length - 1 && (
                          <div className="mt-2 w-px flex-1 bg-[var(--line)] min-h-[24px]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-black text-[var(--ink)]">
                            {loc.name}
                          </h3>
                          <WorldStatusBadge status={effectiveStatus} />
                        </div>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {loc.description}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} />{" "}
                            {loc.quests.filter((q) => q.type === "main").length}{" "}
                            main quest
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {loc.quests.filter((q) => q.type !== "main").length}{" "}
                            other quest
                          </span>
                          <span>{pct}% complete</span>
                        </div>
                        <div className="mt-2 max-w-[320px]">
                          <ProgressBar value={locked ? 0 : pct} />
                        </div>
                        {!locked && (
                          <div className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--primary)]">
                            {effectiveStatus === "completed"
                              ? "Review location"
                              : "Enter location"}{" "}
                            <ArrowRight size={15} />
                          </div>
                        )}
                      </div>
                    </div>
                  );

                  return locked ? (
                    <div key={loc.id}>{content}</div>
                  ) : previewMode ? (
                    <button
                      key={loc.id}
                      type="button"
                      className="block w-full text-left"
                      onClick={() => onSelectLocation?.(loc.id)}
                    >
                      {content}
                    </button>
                  ) : (
                    <Link
                      key={loc.id}
                      href={worldRoutes.location(world.id, loc.id)}
                      className="block"
                    >
                      {content}
                    </Link>
                  );
                })}
              </div>
            </Card>
          ))}

          {regions.length === 0 && (
            <Card className="p-6 text-center">
              <div className="text-4xl">🗺️</div>
              <h2 className="mt-3 text-xl font-black">Map coming soon</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Regions and locations for this world are being prepared.
              </p>
            </Card>
          )}
        </div>
      )}
    </section>
  );
}
