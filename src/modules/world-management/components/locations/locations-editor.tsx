"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { saveLocationsAdminAction } from "@/modules/world-management/server/actions";
import { AssetUploadField } from "@/modules/world-management/components/shared/asset-upload-field";
import { CoverGradientPicker } from "@/modules/world-management/components/shared/cover-gradient-picker";
import type { CmsLocation, CmsRegion } from "@/modules/world-management/types/cms";

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";

export function LocationsEditor({
  worldId,
  initialLocations,
  regions,
}: {
  worldId: string;
  initialLocations: CmsLocation[];
  regions: CmsRegion[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CmsLocation[]>(
    [...initialLocations].sort((a, b) => a.order - b.order),
  );
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(items, setItems);

  const add = () => {
    const regionId = regions[0]?.id ?? "";
    setItems((p) => [
      ...p,
      {
        id: `loc-${crypto.randomUUID()}`,
        worldId,
        regionId,
        order: p.length,
        name: `Location ${p.length + 1}`,
        description: "",
        sceneEmoji: "📍",
        sceneGradient: "from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]",
        backgroundImageUrl: null,
        mapX: null,
        mapY: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  };
  const update = (id: string, patch: Partial<CmsLocation>) =>
    setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const save = () => {
    setMsg(null);
    startTransition(async () => {
      try {
        await saveLocationsAdminAction(
          worldId,
          items.map((x, i) => ({ ...x, order: i })),
        );
        setMsg("Locations saved.");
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
          {items.length} location(s)
        </p>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
        >
          <Plus size={16} /> Add Location
        </button>
      </div>
      {regions.length === 0 && (
        <p className="text-sm text-amber-600">
          Buat region dulu sebelum menambah lokasi.
        </p>
      )}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            {...drag.getDragProps(idx)}
            className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold">Location {idx + 1}</p>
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
                value={item.name}
                onChange={(e) => update(item.id, { name: e.target.value })}
                placeholder="Name"
              />
              <select
                className={inputCls}
                value={item.regionId}
                onChange={(e) => update(item.id, { regionId: e.target.value })}
              >
                <option value="">Select region</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <input
                className={inputCls}
                value={item.description}
                onChange={(e) =>
                  update(item.id, { description: e.target.value })
                }
                placeholder="Description"
              />
              <input
                className={inputCls}
                value={item.sceneEmoji}
                onChange={(e) =>
                  update(item.id, { sceneEmoji: e.target.value })
                }
                placeholder="Scene emoji"
              />
              <div className="space-y-1 text-sm sm:col-span-2">
                <span className="block font-semibold">Scene Gradient</span>
                <CoverGradientPicker
                  value={item.sceneGradient}
                  onChange={(sceneGradient) =>
                    update(item.id, { sceneGradient })
                  }
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <input
                  className={inputCls}
                  value={item.backgroundImageUrl ?? ""}
                  onChange={(e) =>
                    update(item.id, {
                      backgroundImageUrl: e.target.value || null,
                    })
                  }
                  placeholder="Background image URL (optional)"
                />
                <AssetUploadField folder={`worlds/${worldId}/locations`} label="Upload Background" onUploaded={(url) => update(item.id, { backgroundImageUrl: url })} />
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
        {pending ? "Saving..." : "Save Locations"}
      </button>
    </div>
  );
}
