"use client";

import { CalendarRange, Pencil, Plus } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { useState, useTransition } from "react";
import { createBatchAction, updateBatchAction } from "../server/actions";

type Program = { id: string; name: string };
type Batch = {
  id: string;
  programId: string;
  name: string;
  code: string;
  batchNumber: number | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  capacity: number | null;
  status: string;
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";
const toDate = (v: any) => {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const statusTone: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  upcoming: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  completed: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  archived: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

export function BatchesManager({
  initial,
  programs,
}: {
  initial: Batch[];
  programs: Program[];
}) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const empty = {
    programId: programs[0]?.id ?? "",
    name: "",
    code: "",
    batchNumber: "",
    startDate: "",
    endDate: "",
    capacity: "",
    status: "draft",
  };
  const [form, setForm] = useState<any>(empty);

  function openNew() {
    setEditing(null);
    setForm({ ...empty, programId: programs[0]?.id ?? "" });
  }
  function openEdit(b: Batch) {
    setEditing(b);
    setForm({
      programId: b.programId,
      name: b.name,
      code: b.code,
      batchNumber: b.batchNumber ?? "",
      startDate: toDate(b.startDate),
      endDate: toDate(b.endDate),
      capacity: b.capacity ?? "",
      status: b.status,
    });
  }
  function submit() {
    setErr(null);
    start(async () => {
      try {
        const payload = {
          ...form,
          code: form.code.toUpperCase(),
          batchNumber:
            form.batchNumber === "" ? null : Number(form.batchNumber),
          capacity: form.capacity === "" ? null : Number(form.capacity),
          startDate: form.startDate || null,
          endDate: form.endDate || null,
        };
        const r = editing
          ? await updateBatchAction(editing.id, payload)
          : await createBatchAction(payload);
        setItems((prev) => {
          const idx = prev.findIndex((x) => x.id === (r as any).id);
          if (idx === -1) return [r as any, ...prev];
          const n = [...prev];
          n[idx] = r as any;
          return n;
        });
        openNew();
        router.refresh();
      } catch (e) {
        setErr(e instanceof Error ? e.message : t("failed"));
      }
    });
  }
  const progName = (id: string) =>
    programs.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_45%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              <CalendarRange className="size-3.5" /> {t("onlineClass")}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)]">
              {t("batchesTitle")}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Group students into batches under each intensive program.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/80 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              {t("totalBatchesLabel")}
            </div>
            <div className="mt-1 text-3xl font-black text-[var(--ink)]">
              {items.length}
            </div>
          </div>
        </div>
      </section>

      {err && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {err}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div>
            <h2 className="text-lg font-black text-[var(--ink)]">
              {editing ? t("editBatch") : t("createBatch")}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Set program, schedule, capacity, and status.
            </p>
          </div>
          <select
            className={inputCls}
            value={form.programId}
            onChange={(e) => setForm({ ...form, programId: e.target.value })}
          >
            <option value="">Select program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            className={inputCls}
            placeholder={t("batchName")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className={inputCls}
            placeholder="Code"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              placeholder="Batch #"
              type="number"
              value={form.batchNumber}
              onChange={(e) =>
                setForm({ ...form, batchNumber: e.target.value })
              }
            />
            <input
              className={inputCls}
              placeholder={t("capacityLabel")}
              type="number"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <input
              className={inputCls}
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {["draft", "upcoming", "active", "completed", "archived"].map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ),
            )}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={submit}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
            >
              <Plus className="size-4" />
              {pending
                ? "Saving..."
                : editing
                  ? "Save Changes"
                  : "Create Batch"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={openNew}
                className="h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)]">
          <div className="border-b border-[var(--line)] px-5 py-4">
            <h2 className="font-bold text-[var(--ink)]">All Batches</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--bg)] text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Batch</th>
                  <th className="px-5 py-3 font-semibold">{t("program")}</th>
                  <th className="px-5 py-3 font-semibold">{t("status")}</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => (
                  <tr
                    key={b.id}
                    className="border-t border-[var(--line)] hover:bg-[var(--bg)]/40"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[var(--ink)]">
                        {b.name}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--muted)]">
                        {b.code}
                        {b.batchNumber != null ? ` · #${b.batchNumber}` : ""}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {progName(b.programId)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusTone[b.status] ?? statusTone.draft}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg)]"
                      >
                        <Pencil className="size-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-[var(--muted)]"
                    >
                      No batches yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
