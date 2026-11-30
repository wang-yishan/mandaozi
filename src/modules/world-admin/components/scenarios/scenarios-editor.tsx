"use client";

import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-admin/hooks/use-drag-reorder";
import { saveScenariosAdminAction } from "@/modules/world-admin/server/actions";
import type {
  CmsLocation,
  CmsNpc,
  CmsQuest,
  CmsScenario,
} from "@/modules/world-admin/types/cms";

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";

export function ScenariosEditor({
  worldId,
  initialScenarios,
  locations,
  npcs,
  quests,
}: {
  worldId: string;
  initialScenarios: CmsScenario[];
  locations: CmsLocation[];
  npcs: CmsNpc[];
  quests: CmsQuest[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CmsScenario[]>([...initialScenarios]);
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(items, setItems);

  const add = () =>
    setItems((p) => [
      ...p,
      {
        id: `sc-${crypto.randomUUID()}`,
        worldId,
        locationId: locations[0]?.id ?? "",
        title: `Scenario ${p.length + 1}`,
        narrative: "",
        goal: "",
        npcIds: [],
        questIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  const update = (id: string, patch: Partial<CmsScenario>) =>
    setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const toggleId = (arr: string[], id: string) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
  const save = () => {
    setMsg(null);
    startTransition(async () => {
      try {
        await saveScenariosAdminAction(worldId, items);
        setMsg("Scenarios saved.");
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Save failed");
      }
    });
  };

  return (
    <div className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {items.length} scenario(s)
        </p>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
        >
          <Plus size={16} /> Add Scenario
        </button>
      </div>
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            {...drag.getDragProps(idx)}
            className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Scenario {idx + 1}</p>
              <button
                type="button"
                onClick={() =>
                  setItems((p) => p.filter((x) => x.id !== item.id))
                }
                className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={inputCls}
                value={item.title}
                onChange={(e) => update(item.id, { title: e.target.value })}
                placeholder="Title"
              />
              <select
                className={inputCls}
                value={item.locationId}
                onChange={(e) =>
                  update(item.id, { locationId: e.target.value })
                }
              >
                <option value="">Select location</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className={`${inputCls} min-h-[80px]`}
              value={item.narrative}
              onChange={(e) => update(item.id, { narrative: e.target.value })}
              placeholder="Narrative"
            />
            <input
              className={inputCls}
              value={item.goal}
              onChange={(e) => update(item.id, { goal: e.target.value })}
              placeholder="Goal"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                    NPCs
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      window.open(
                        `/admin/worlds/${worldId}/characters`,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                  >
                    <ExternalLink size={12} aria-hidden="true" />
                    Manage in Characters &amp; Dialogues
                  </button>
                </div>
                <div className="max-h-40 space-y-1 overflow-auto rounded-xl border border-[var(--line)] p-2">
                  {npcs.map((n) => (
                    <label
                      key={n.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={item.npcIds.includes(n.id)}
                        onChange={() =>
                          update(item.id, {
                            npcIds: toggleId(item.npcIds, n.id),
                          })
                        }
                      />
                      {n.name}
                    </label>
                  ))}
                  {npcs.length === 0 && (
                    <p className="text-xs text-[var(--muted)]">No NPCs yet.</p>
                  )}
                </div>
              </div>
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                    Quests
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      window.open(
                        `/admin/worlds/${worldId}/quests`,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                  >
                    <ExternalLink size={12} aria-hidden="true" />
                    Manage in Quests
                  </button>
                </div>
                <div className="max-h-40 space-y-1 overflow-auto rounded-xl border border-[var(--line)] p-2">
                  {quests.map((q) => (
                    <label
                      key={q.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={item.questIds.includes(q.id)}
                        onChange={() =>
                          update(item.id, {
                            questIds: toggleId(item.questIds, q.id),
                          })
                        }
                      />
                      {q.title}
                    </label>
                  ))}
                  {quests.length === 0 && (
                    <p className="text-xs text-[var(--muted)]">
                      No quests yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save Scenarios"}
      </button>
    </div>
  );
}
