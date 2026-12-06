"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { saveRegionsAdminAction } from "@/modules/world-management/server/actions";
import type { CmsRegion } from "@/modules/world-management/types/cms";

function move<T>(arr: T[], i: number, d: -1 | 1) { const n=[...arr]; const j=i+d; if(j<0||j>=n.length) return n; [n[i],n[j]]=[n[j],n[i]]; return n; }
function newRegion(worldId: string, order: number): CmsRegion {
  return {
    id: `region-${crypto.randomUUID()}`,
    worldId,
    order,
    name: `Region ${order + 1}`,
    description: "",
    mapX: null,
    mapY: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function RegionsEditor({
  worldId,
  initialRegions,
}: {
  worldId: string;
  initialRegions: CmsRegion[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [regions, setRegions] = useState<CmsRegion[]>(
    [...initialRegions].sort((a, b) => a.order - b.order),
  );
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(regions, setRegions);

  const update = (id: string, patch: Partial<CmsRegion>) =>
    setRegions((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );

  const save = () => {
    setMsg(null);
    startTransition(async () => {
      try {
        await saveRegionsAdminAction(
          worldId,
          regions.map((r, i) => ({ ...r, order: i })),
        );
        setMsg("Regions saved.");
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
          {regions.length} region(s)
        </p>
        <button
          type="button"
          onClick={() =>
            setRegions((p) => [...p, newRegion(worldId, p.length)])
          }
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
        >
          <Plus size={16} /> Add Region
        </button>
      </div>
      <div className="space-y-3">
        {regions.map((region, idx) => (
          <div
            key={region.id}
            {...drag.getDragProps(idx)}
            className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold">Region {idx + 1}</p>
              <button
                type="button"
                onClick={() =>
                  setRegions((p) => p.filter((r) => r.id !== region.id))
                }
                className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={inputCls}
                value={region.name}
                onChange={(e) => update(region.id, { name: e.target.value })}
                placeholder="Region name"
              />
              <input
                className={inputCls}
                value={region.description}
                onChange={(e) =>
                  update(region.id, { description: e.target.value })
                }
                placeholder="Description"
              />
              <input
                className={inputCls}
                type="number"
                value={region.mapX ?? ""}
                onChange={(e) =>
                  update(region.id, {
                    mapX: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Map X (optional)"
              />
              <input
                className={inputCls}
                type="number"
                value={region.mapY ?? ""}
                onChange={(e) =>
                  update(region.id, {
                    mapY: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Map Y (optional)"
              />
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
        {pending ? "Saving..." : "Save Regions"}
      </button>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";
