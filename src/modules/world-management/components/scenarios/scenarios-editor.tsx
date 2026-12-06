"use client";

import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { saveScenariosAdminAction } from "@/modules/world-management/server/actions";
import type {
  CmsLocation,
  CmsNpc,
  CmsQuest,
  CmsScenario,
} from "@/modules/world-management/types/cms";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";

function MultiIdCombobox({
  label,
  items,
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  items: Array<{ id: string; label: string }>;
  value: string[];
  onChange: (ids: string[]) => void;
  placeholder?: string;
}) {
  const anchor = useComboboxAnchor();
  const ids = Array.from(new Set([...items.map((i) => i.id), ...value]));
  const labelById = new Map(items.map((i) => [i.id, i.label]));

  return (
    <div className="block space-y-1 text-sm">
      {label ? <span className="font-semibold">{label}</span> : null}
      <Combobox
        multiple
        autoHighlight
        items={ids}
        value={value}
        onValueChange={(next) => onChange(next as string[])}
      >
        <ComboboxChips ref={anchor} className="w-full">
          <ComboboxValue>
            {(values) => (
              <>
                {(values as string[]).map((id) => (
                  <ComboboxChip key={id}>{labelById.get(id) ? `${labelById.get(id)}` : id}</ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder={placeholder ?? "Search..."} />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                <div className="flex flex-col">
                  <span className="font-medium">{labelById.get(item) ?? item}</span>
                  {labelById.get(item) ? <span className="text-xs text-[var(--muted)]">{item}</span> : null}
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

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
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">NPCs</p>
                  <button
                    type="button"
                    onClick={() => window.open(`/admin/worlds/${worldId}/characters`, "_blank", "noopener,noreferrer")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                  >
                    <ExternalLink size={12} aria-hidden="true" />
                    Manage in Characters &amp; Dialogues
                  </button>
                </div>
                <MultiIdCombobox
                  items={npcs.map((n) => ({ id: n.id, label: n.name }))}
                  value={item.npcIds ?? []}
                  onChange={(npcIds) => update(item.id, { npcIds })}
                  placeholder="Search NPCs..."
                />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Quests</p>
                  <button
                    type="button"
                    onClick={() => window.open(`/admin/worlds/${worldId}/quests`, "_blank", "noopener,noreferrer")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                  >
                    <ExternalLink size={12} aria-hidden="true" />
                    Manage in Quests
                  </button>
                </div>
                <MultiIdCombobox
                  items={quests.map((q) => ({ id: q.id, label: q.title }))}
                  value={item.questIds ?? []}
                  onChange={(questIds) => update(item.id, { questIds })}
                  placeholder="Search quests..."
                />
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
