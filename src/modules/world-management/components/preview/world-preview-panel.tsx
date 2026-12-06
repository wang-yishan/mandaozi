"use client";

import { useMemo, useState, useTransition } from "react";
import { validateWorldPublishAdminAction } from "@/modules/world-management/server/actions";
import type { CmsWorldAggregate, PublishValidationIssue } from "@/modules/world-management/types/cms";
import { cmsAggregateToActivities, cmsAggregateToNpcs, cmsAggregateToPlayerWorld, cmsAggregateToQuest } from "@/modules/world-client/domain/cms-to-player";
import { WorldMapView } from "@/modules/world-client/ui/components/map/world-map-view";
import { LocationDetailView } from "@/modules/world-client/ui/components/location/location-detail-view";
import { QuestDetailView } from "@/modules/world-client/ui/components/quest/quest-detail-view";
import { QuestPlayerView } from "@/modules/world-client/ui/components/player/quest-player-view";

type PreviewMode = "map" | "location" | "quest" | "play";

export function WorldPreviewPanel({ aggregate }: { aggregate: CmsWorldAggregate }) {
  const [pending, startTransition] = useTransition();
  const [issues, setIssues] = useState<PublishValidationIssue[] | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);
  const [mode, setMode] = useState<PreviewMode>("map");
  const [locationId, setLocationId] = useState(aggregate.locations[0]?.id ?? "");
  const [questId, setQuestId] = useState(aggregate.quests[0]?.id ?? "");

  const draftWorld = useMemo(() => cmsAggregateToPlayerWorld(aggregate), [aggregate]);
  const draftQuests = useMemo(() => aggregate.quests.map(cmsAggregateToQuest), [aggregate]);
  const draftActivities = useMemo(() => cmsAggregateToActivities(aggregate), [aggregate]);
  const draftNpcs = useMemo(() => cmsAggregateToNpcs(aggregate), [aggregate]);

  const selectedLocation = useMemo(() => {
    for (const r of draftWorld.regions) for (const l of r.locations) if (l.id === locationId) return { region: r, location: l };
    return null;
  }, [draftWorld, locationId]);
  const selectedQuest = useMemo(() => draftQuests.find((q) => q.id === questId) ?? null, [draftQuests, questId]);
  const selectedQuestActivities = useMemo(() => draftActivities.filter((a) => a.questId === questId), [draftActivities, questId]);

  const run = () => {
    startTransition(async () => {
      const res = await validateWorldPublishAdminAction(aggregate.world.id);
      setOk(res.ok);
      setIssues(res.issues);
    });
  };

  const { world, regions, locations, scenarios, npcs, quests, activities } = aggregate;

  return (
    <div className="space-y-4">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">Publish Validation</h3>
            <p className="text-sm text-[var(--muted)]">Cek draft dan preview alur player.</p>
          </div>
          <button type="button" onClick={run} disabled={pending} className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Validating..." : "Run Validation"}</button>
        </div>
        {ok !== null && <div className={`mt-4 rounded-xl p-3 text-sm ${ok ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-red-500/10 text-red-700 dark:text-red-300"}`}>{ok ? "World valid untuk publish." : "World belum valid untuk publish."}</div>}
        {issues && issues.length > 0 && <div className="mt-4 space-y-2">{issues.map((issue, i) => <div key={`${issue.path}-${issue.entityId ?? "none"}-${i}`} className={`rounded-xl border px-3 py-2 text-sm ${issue.severity === "error" ? "border-red-500/20 bg-red-500/5" : "border-amber-500/20 bg-amber-500/5"}`}><p className="font-semibold uppercase text-[11px] tracking-wide">{issue.severity} · {issue.entityType}</p><p>{issue.message}</p><p className="text-xs text-[var(--muted)]">{issue.path}{issue.entityId ? ` · ${issue.entityId}` : ""}</p></div>)}</div>}
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["map","location","quest","play"] as PreviewMode[]).map((m) => <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-xl px-3 py-2 text-sm font-semibold capitalize ${mode===m?"bg-[var(--primary-soft)] text-[var(--primary)]":"border border-[var(--line)]"}`}>{m}</button>)}
          {(mode==="location") && <select className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm" value={locationId} onChange={(e)=>setLocationId(e.target.value)}>{aggregate.locations.map((l)=><option key={l.id} value={l.id}>{l.name}</option>)}</select>}
          {(mode==="quest"||mode==="play") && <select className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm" value={questId} onChange={(e)=>setQuestId(e.target.value)}>{aggregate.quests.map((q)=><option key={q.id} value={q.id}>{q.title}</option>)}</select>}
        </div>
        <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">Preview - Draft data (local prototype state only; no server events recorded, no navigation out of admin).</div>
        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2">
          {mode === "map" && <WorldMapView world={draftWorld} allWorlds={[draftWorld]} previewMode onSelectLocation={(id) => { setLocationId(id); setMode("location"); }} />}
          {mode === "location" && selectedLocation && <LocationDetailView world={draftWorld} region={selectedLocation.region} location={selectedLocation.location} npcs={draftNpcs.filter((n)=>selectedLocation.location.scenario.npcIds.includes(n.id))} previewMode onSelectQuest={(id) => { setQuestId(id); setMode("quest"); }} />}
          {mode === "location" && !selectedLocation && <p className="p-4 text-sm text-[var(--muted)]">No location selected.</p>}
          {mode === "quest" && selectedQuest && <QuestDetailView worldId={draftWorld.id} quest={selectedQuest} previewMode onStartPlay={() => setMode("play")} />}
          {mode === "quest" && !selectedQuest && <p className="p-4 text-sm text-[var(--muted)]">No quest selected.</p>}
          {mode === "play" && selectedQuest && <QuestPlayerView worldId={draftWorld.id} quest={selectedQuest} activities={selectedQuestActivities} previewMode onComplete={() => setMode("quest")} />}
          {mode === "play" && !selectedQuest && <p className="p-4 text-sm text-[var(--muted)]">No quest selected.</p>}
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h3 className="text-lg font-bold">Draft Summary</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{[["Regions", regions.length],["Locations", locations.length],["Scenarios", scenarios.length],["NPCs", npcs.length],["Quests", quests.length],["Activities", activities.length]].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-[var(--bg)] p-3 text-center"><p className="text-2xl font-black">{value}</p><p className="text-xs text-[var(--muted)]">{label}</p></div>)}</div>
      </div>
    </div>
  );
}
