"use client";

import { BookOpen, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { useState, useTransition } from "react";
import {
  createCurriculumAction,
  deleteCurriculumAction,
  updateCurriculumAction,
} from "../server/actions";
import { RichTextEditor } from "./rich-text-editor";

type Curriculum = {
  id: string;
  name: string;
  description: string | null;
  content: string | null;
  contentFormat: string | null;
  status: string;
};

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";
const statusTone: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  archived: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

const emptyForm = {
  name: "",
  description: "",
  content: "",
  contentFormat: "md" as const,
  status: "draft",
};

export function CurriculumManager({ initial }: { initial: Curriculum[] }) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Curriculum | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [sel, setSel] = useState<Curriculum | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setPreview(false);
  }

  function openEdit(c: Curriculum) {
    setEditing(c);
    setSel(c);
    setForm({
      name: c.name,
      description: c.description ?? "",
      content: c.content ?? "",
      contentFormat: (c.contentFormat as "md") ?? "md",
      status: c.status,
    });
    setPreview(false);
  }

  function openView(c: Curriculum) {
    setSel(c);
    setEditing(null);
    setForm({
      name: c.name,
      description: c.description ?? "",
      content: c.content ?? "",
      contentFormat: (c.contentFormat as "md") ?? "md",
      status: c.status,
    });
    setPreview(true);
  }

  function submit() {
    setErr(null);
    start(async () => {
      try {
        const r = editing
          ? await updateCurriculumAction(editing.id, form)
          : await createCurriculumAction(form);
        const saved = r as Curriculum;
        setItems((prev) => {
          const i = prev.findIndex((x) => x.id === saved.id);
          if (i === -1) return [saved, ...prev];
          const n = [...prev];
          n[i] = { ...n[i], ...saved };
          return n;
        });
        setSel(saved);
        setPreview(true);
        setEditing(null);
        router.refresh();
      } catch (e) {
        setErr(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  function remove(c: Curriculum) {
    if (!confirm(`${t("deleteCurriculumConfirm")} "${c.name}"?`)) return;
    setErr(null);
    start(async () => {
      try {
        await deleteCurriculumAction(c.id);
        setItems((prev) => prev.filter((x) => x.id !== c.id));
        if (sel?.id === c.id) {
          setSel(null);
          setPreview(false);
        }
        if (editing?.id === c.id) openNew();
        router.refresh();
      } catch (e) {
        setErr(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_45%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              <BookOpen className="size-3.5" /> {t("onlineClass")}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)]">
              {t("curriculumTitle")}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Kelola curriculum dengan konten MDX langsung di halaman ini.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/80 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              Curricula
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

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-[var(--ink)]">
                {editing ? t("editCurriculum") : t("createCurriculum")}
              </h2>
              <p className="text-sm text-[var(--muted)]">
                {t("curriculumTitle")} dengan konten MDX.
              </p>
            </div>
            <input
              className={inputCls}
              placeholder={t("curriculumName")}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <textarea
              className={`${inputCls} min-h-[80px]`}
              placeholder="Short description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
                {pending ? "Saving..." : editing ? "Save Changes" : "Create"}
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
              <h2 className="font-bold text-[var(--ink)]">All Curricula</h2>
            </div>
            <div className="divide-y divide-[var(--line)]">
              {items.map((c) => (
                <div
                  key={c.id}
                  className={`px-5 py-4 ${sel?.id === c.id ? "bg-[var(--primary)]/5" : "hover:bg-[var(--bg)]/40"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openView(c)}
                      className="min-w-0 text-left flex-1"
                    >
                      <div className="font-semibold text-[var(--ink)]">
                        {c.name}
                      </div>
                      <div className="mt-1">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusTone[c.status] ?? statusTone.draft}`}
                        >
                          {c.status}
                        </span>
                      </div>
                    </button>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold"
                        title="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs font-semibold text-red-600 dark:text-red-300"
                        title="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div className="px-5 py-10 text-center text-sm text-[var(--muted)]">
                  No curricula yet.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
          {!sel && !editing ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--muted)]">
                <BookOpen className="size-6" />
              </div>
              <h2 className="mt-4 font-bold text-[var(--ink)]">
                Select a curriculum
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Pilih curriculum untuk melihat atau edit konten MDX.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
                    {t("curriculumTitle")} Content (MDX)
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-[var(--ink)]">
                    {editing ? form.name || "Untitled" : sel?.name}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {editing
                      ? "Edit konten MDX dengan Tiptap editor di bawah."
                      : "Preview konten curriculum."}
                  </p>
                </div>
                {sel && !editing && (
                  <button
                    type="button"
                    onClick={() => openEdit(sel)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
                  >
                    <Pencil className="size-4" /> Edit
                  </button>
                )}
              </div>

              {editing ? (
                <div className="space-y-3">
                  <RichTextEditor
                    value={form.content}
                    onChange={(md) => setForm((p) => ({ ...p, content: md }))}
                    placeholder="Tulis konten curriculum (MDX/Markdown)..."
                    minHeightClass="min-h-[320px]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={submit}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
                    >
                      {pending ? "Saving..." : "Save Content"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(null);
                        if (sel) openView(sel);
                      }}
                      className="h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                    <Eye className="size-3.5" /> Preview
                  </div>
                  {sel?.content ? (
                    <article className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-sm leading-relaxed text-[var(--ink)] whitespace-pre-wrap">
                      {sel.content}
                    </article>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                      Belum ada konten MDX. Klik Edit untuk menambahkan konten.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
