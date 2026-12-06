"use client";

import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CmsActivity, CmsLocation, CmsQuest, CmsScenario } from "@/modules/world-management/types/cms";
import { saveQuestsAdminAction } from "@/modules/world-management/server/actions";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

const inputCls = "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";

function newQuest(worldId: string, n: number, locationId: string, scenarioId: string): CmsQuest {
  const id = `quest-${crypto.randomUUID()}`;
  return {
    id, worldId, locationId, scenarioId, type: "main", order: n, title: `Quest ${n + 1}`, description: "", story: "",
    requirements: [], objectives: [{ id: `obj-${crypto.randomUUID()}`, questId: id, text: "Complete the objective", required: true }],
    reward: { exp: 50 }, contentStatus: "draft", activityIds: [], challengeConfig: null,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}

function move<T>(arr: T[], idx: number, dir: -1 | 1) {
  const next = [...arr];
  const j = idx + dir;
  if (j < 0 || j >= next.length) return next;
  [next[idx], next[j]] = [next[j], next[idx]];
  return next;
}

export function QuestsEditor({ worldId, initialQuests, initialActivities, locations, scenarios }: { worldId: string; initialQuests: CmsQuest[]; initialActivities: CmsActivity[]; locations: CmsLocation[]; scenarios: CmsScenario[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CmsQuest[]>(() =>
    [...initialQuests]
      .sort((a, b) => a.order - b.order)
      .map((q) => {
        const derived = q.objectives.map((o) => o.targetActivityId).filter((id): id is string => Boolean(id));
        return { ...q, activityIds: derived.length > 0 ? derived : (q.activityIds ?? []) };
      }),
  );
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(items, setItems);

  const update = (id: string, patch: Partial<CmsQuest>) => setItems((p) => p.map((x) => x.id === id ? { ...x, ...patch } : x));
  const syncObjectives = (questId: string, objectives: CmsQuest["objectives"]) =>
    update(questId, {
      objectives,
      activityIds: objectives.map((o) => o.targetActivityId).filter((id): id is string => Boolean(id)),
    });
  const save = () => {
    setMsg(null);
    startTransition(async () => {
      try {
        await saveQuestsAdminAction(worldId, { quests: items.map((q, i) => { const derived = q.objectives.map((o) => o.targetActivityId).filter((id): id is string => Boolean(id)); return { ...q, order: i, activityIds: derived.length > 0 ? derived : (q.activityIds ?? []) }; }), activities: initialActivities });
        setMsg("Quests saved.");
        router.refresh();
      } catch (e) { setMsg(e instanceof Error ? e.message : "Save failed"); }
    });
  };

  return (
    <div className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3"><p className="text-sm text-[var(--muted)]">{items.length} quest(s)</p><button type="button" onClick={() => setItems((p) => [...p, newQuest(worldId, p.length, locations[0]?.id ?? "", scenarios[0]?.id ?? "")])} className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"><Plus size={16} /> Add Quest</button></div>
      <div className="space-y-3">{items.map((q, idx) => (
        <div key={q.id} {...drag.getDragProps(idx)} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">Quest {idx + 1}</p><div className="flex gap-1"><button type="button" onClick={() => setItems((p) => move(p, idx, -1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowUp size={15}/></button><button type="button" onClick={() => setItems((p) => move(p, idx, 1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowDown size={15}/></button><button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== q.id))} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={16} /></button></div></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputCls} value={q.title} onChange={(e) => update(q.id, { title: e.target.value })} placeholder="Title" />
            <select className={inputCls} value={q.type} onChange={(e) => update(q.id, { type: e.target.value as any })}><option value="main">main</option><option value="side">side</option><option value="challenge">challenge</option></select>
            <select className={inputCls} value={q.locationId} onChange={(e) => update(q.id, { locationId: e.target.value })}><option value="">Select location</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
            <select className={inputCls} value={q.scenarioId} onChange={(e) => update(q.id, { scenarioId: e.target.value })}><option value="">Select scenario</option>{scenarios.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
          </div>
          <textarea className={`${inputCls} min-h-[72px]`} value={q.description} onChange={(e) => update(q.id, { description: e.target.value })} placeholder="Description" />
          <textarea className={`${inputCls} min-h-[72px]`} value={q.story} onChange={(e) => update(q.id, { story: e.target.value })} placeholder="Story" />

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm"><span className="font-semibold">Reward EXP</span><input type="number" className={inputCls} value={q.reward.exp} onChange={(e) => update(q.id, { reward: { ...q.reward, exp: Number(e.target.value) } })} /></label>
            <label className="text-sm sm:col-span-2"><span className="font-semibold">Reward Badge (optional)</span><input className={inputCls} value={q.reward.badge ?? ""} onChange={(e) => update(q.id, { reward: { ...q.reward, badge: e.target.value || undefined } })} /></label>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold">Objectives</p><button type="button" className="text-xs font-semibold text-[var(--primary)]" onClick={() => syncObjectives(q.id, [...q.objectives, { id: `obj-${crypto.randomUUID()}`, questId: q.id, text: "", required: true }])}>+ Add objective</button></div>
            {q.objectives.map((o, oi) => (
              <div key={o.id} className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] items-center">
                <input className={inputCls} value={o.text} onChange={(e) => syncObjectives(q.id, q.objectives.map((x, i) => i === oi ? { ...x, text: e.target.value } : x))} placeholder="Objective text" />
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={o.required} onChange={(e) => syncObjectives(q.id, q.objectives.map((x, i) => i === oi ? { ...x, required: e.target.checked } : x))} /> Required</label>
                <select className={inputCls} value={o.targetActivityId ?? ""} onChange={(e) => syncObjectives(q.id, q.objectives.map((x, i) => i === oi ? { ...x, targetActivityId: e.target.value || undefined } : x))}>
                  <option value="">Select activity</option>
                  {initialActivities.map((a) => <option key={a.id} value={a.id}>{a.id} — {a.title}</option>)}
                </select>
                <button type="button" onClick={() => syncObjectives(q.id, q.objectives.filter((_, i) => i !== oi))} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={14}/></button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold">Requirements</p><button type="button" className="text-xs font-semibold text-[var(--primary)]" onClick={() => update(q.id, { requirements: [...q.requirements, { id: `req-${crypto.randomUUID()}`, text: "", met: false, targetId: "", mode: "done", targetPercent: 100 }] })}>+ Add requirement</button></div>
            {q.requirements.map((r, ri) => {
              const reqItems = Array.from(new Set([
                ...initialQuests.filter((x) => x.id !== q.id).map((x) => x.id),
                ...initialActivities.map((a) => a.id),
                ...(r.targetId ? [r.targetId] : []),
              ]));
              const reqLabel = (id: string) => {
                const quest = initialQuests.find((x) => x.id === id);
                if (quest) return `${id} — ${quest.title}`;
                const act = initialActivities.find((a) => a.id === id);
                if (act) return `${id} — ${act.title}`;
                return id;
              };
              return (
                <div key={r.id} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2">
                  <div className="flex justify-end"><button type="button" onClick={() => update(q.id, { requirements: q.requirements.filter((_, i) => i !== ri) })} className="rounded-lg p-1 text-red-600 hover:bg-red-500/10"><Trash2 size={14}/></button></div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs"><span className="font-semibold">Target ID</span>
                      <Combobox items={reqItems} value={r.targetId ?? ""} onValueChange={(v) => update(q.id, { requirements: q.requirements.map((x, i) => i === ri ? { ...x, targetId: (v as string) ?? "" } : x) })}>
                        <ComboboxInput placeholder="Select existing ID..." showClear className="w-full" />
                        <ComboboxContent>
                          <ComboboxEmpty>No items found.</ComboboxEmpty>
                          <ComboboxList>
                            {(item: string) => <ComboboxItem key={item} value={item}>{reqLabel(item)}</ComboboxItem>}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    </label>
                    <label className="block space-y-1 text-xs"><span className="font-semibold">Mode</span>
                      <select className={inputCls} value={r.mode ?? "done"} onChange={(e) => update(q.id, { requirements: q.requirements.map((x, i) => i === ri ? { ...x, mode: e.target.value as "done" | "percentage" } : x) })}>
                        <option value="done">Done</option>
                        <option value="percentage">Percentage</option>
                      </select>
                    </label>
                  </div>
                  {(r.mode ?? "done") === "percentage" && (
                    <label className="block space-y-1 text-xs"><span className="font-semibold">Target Percent (%)</span><input type="number" min={0} max={100} className={inputCls} value={r.targetPercent ?? 100} onChange={(e) => update(q.id, { requirements: q.requirements.map((x, i) => i === ri ? { ...x, targetPercent: Number(e.target.value) } : x) })} /></label>
                  )}
                  <label className="block space-y-1 text-xs"><span className="font-semibold">Label</span><input className={inputCls} value={r.text} onChange={(e) => update(q.id, { requirements: q.requirements.map((x, i) => i === ri ? { ...x, text: e.target.value } : x) })} placeholder="Requirement label" /></label>
                </div>
              );
            })}
          </div>

          {q.type === "challenge" && (
            <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
              <p className="text-sm font-semibold">Challenge Config</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs"><span className="font-semibold">Time Limit (sec)</span><input type="number" className={inputCls} value={q.challengeConfig?.timeLimitSeconds ?? ""} onChange={(e) => update(q.id, { challengeConfig: { ...(q.challengeConfig ?? {}), timeLimitSeconds: e.target.value === "" ? null : Number(e.target.value) } })} /></label>
                <label className="text-xs"><span className="font-semibold">Max Attempts</span><input type="number" className={inputCls} value={q.challengeConfig?.maxAttempts ?? ""} onChange={(e) => update(q.id, { challengeConfig: { ...(q.challengeConfig ?? {}), maxAttempts: e.target.value === "" ? null : Number(e.target.value) } })} /></label>
                <label className="text-xs"><span className="font-semibold">Pass Score (%)</span><input type="number" className={inputCls} value={q.challengeConfig?.passScorePercent ?? ""} onChange={(e) => update(q.id, { challengeConfig: { ...(q.challengeConfig ?? {}), passScorePercent: e.target.value === "" ? null : Number(e.target.value) } })} /></label>
              </div>
            </div>
          )}


        </div>))}
      </div>
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <button type="button" onClick={save} disabled={pending} className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Saving..." : "Save Quests"}</button>
    </div>
  );
}
