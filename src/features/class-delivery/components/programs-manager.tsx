"use client";

import { BookMarked, Pencil, Plus } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { useState, useTransition } from "react";
import { createProgramAction, updateProgramAction } from "../server/actions";

type Program = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  status: string;
  createdAt: Date | string;
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";
const statusTone: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  archived: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

export function ProgramsManager({ initial }: { initial: Program[] }) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Program | null>(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    status: "draft",
  });
  const [err, setErr] = useState<string | null>(null);

  function openNew() {
    setEditing(null);
    setForm({ name: "", code: "", description: "", status: "draft" });
  }
  function openEdit(p: Program) {
    setEditing(p);
    setForm({
      name: p.name,
      code: p.code,
      description: p.description ?? "",
      status: p.status,
    });
  }
  function submit() {
    setErr(null);
    start(async () => {
      try {
        const payload = { ...form, code: form.code.toUpperCase() };
        const r = editing
          ? await updateProgramAction(editing.id, payload)
          : await createProgramAction(payload);
        setItems((prev) => {
          const idx = prev.findIndex((x) => x.id === (r as any).id);
          if (idx === -1) return [r as any, ...prev];
          const next = [...prev];
          next[idx] = r as any;
          return next;
        });
        openNew();
        router.refresh();
      } catch (e) {
        setErr(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_45%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              <BookMarked className="size-3.5" /> {t("onlineClass")}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)]">
              {t("programsTitle")}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("programsDesc")}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/80 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              {t("totalPrograms")}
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
              {editing ? t("editProgram") : t("createProgram")}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              {t("programIdentity")}
            </p>
          </div>
          <input
            className={inputCls}
            placeholder={t("programName")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className={inputCls}
            placeholder="Code (e.g. HSK-INT)"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
          />
          <textarea
            className={`${inputCls} min-h-[100px]`}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="archived">archived</option>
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
                  : "Create Program"}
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
            <h2 className="font-bold text-[var(--ink)]">All Programs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--bg)] text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Program</th>
                  <th className="px-5 py-3 font-semibold">{t("code")}</th>
                  <th className="px-5 py-3 font-semibold">{t("status")}</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr
                    key={p.id}
                    className="border-t border-[var(--line)] hover:bg-[var(--bg)]/40"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[var(--ink)]">
                        {p.name}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">
                        {p.description || "No description"}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--muted)]">
                        {p.code}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusTone[p.status] ?? statusTone.draft}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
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
                      No programs yet.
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
