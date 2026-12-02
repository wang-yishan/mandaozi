"use client";

import { BookOpen, ChevronRight, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createCurriculumAction,
  createLessonAction,
  createModuleAction,
  listLessonsAction,
  listModulesAction,
  updateCurriculumAction,
} from "../server/actions";

type Curriculum = {
  id: string;
  name: string;
  description: string | null;
  status: string;
};
type Mod = {
  id: string;
  curriculumId: string;
  title: string;
  sequence: number;
};
type Lesson = { id: string; moduleId: string; title: string; sequence: number };
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";
const statusTone: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  archived: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

export function CurriculumManager({ initial }: { initial: Curriculum[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Curriculum | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "draft",
  });
  const [sel, setSel] = useState<Curriculum | null>(null);
  const [modules, setModules] = useState<Mod[]>([]);
  const [lessons, setLessons] = useState<Record<string, Lesson[]>>({});
  const [modTitle, setModTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);

  function openNew() {
    setEditing(null);
    setForm({ name: "", description: "", status: "draft" });
  }
  function openEdit(c: Curriculum) {
    setEditing(c);
    setForm({
      name: c.name,
      description: c.description ?? "",
      status: c.status,
    });
  }
  async function loadCurriculum(c: Curriculum) {
    setSel(c);
    const mods = (await listModulesAction(c.id)) as any;
    setModules(mods);
    const entries = await Promise.all(
      mods.map(
        async (m: any) => [m.id, await listLessonsAction(m.id)] as const,
      ),
    );
    setLessons(Object.fromEntries(entries));
  }
  function submit() {
    setErr(null);
    start(async () => {
      try {
        const r = editing
          ? await updateCurriculumAction(editing.id, form)
          : await createCurriculumAction(form);
        setItems((prev) => {
          const i = prev.findIndex((x) => x.id === (r as any).id);
          if (i === -1) return [r as any, ...prev];
          const n = [...prev];
          n[i] = r as any;
          return n;
        });
        openNew();
        router.refresh();
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Failed");
      }
    });
  }
  function addModule() {
    if (!sel || !modTitle.trim()) return;
    start(async () => {
      await createModuleAction({
        curriculumId: sel.id,
        title: modTitle,
        sequence: modules.length,
      });
      setModTitle("");
      await loadCurriculum(sel);
      router.refresh();
    });
  }
  function addLesson(moduleId: string) {
    const t = (lessonTitle[moduleId] || "").trim();
    if (!t) return;
    start(async () => {
      await createLessonAction({
        moduleId,
        title: t,
        sequence: (lessons[moduleId] || []).length,
      });
      setLessonTitle((p) => ({ ...p, [moduleId]: "" }));
      if (sel) await loadCurriculum(sel);
      router.refresh();
    });
  }

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_45%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              <BookOpen className="size-3.5" /> Online Class
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)]">
              Curriculum
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Build curricula, modules, and lessons for your intensive classes.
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

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-[var(--ink)]">
                {editing ? "Edit Curriculum" : "Create Curriculum"}
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Top-level curriculum container.
              </p>
            </div>
            <input
              className={inputCls}
              placeholder="Curriculum name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <textarea
              className={`${inputCls} min-h-[90px]`}
              placeholder="Description"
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
                      onClick={() => loadCurriculum(c)}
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
                        onClick={() => loadCurriculum(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        Open <ChevronRight className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <Pencil className="size-3.5" />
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
          {!sel ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--muted)]">
                <BookOpen className="size-6" />
              </div>
              <h2 className="mt-4 font-bold text-[var(--ink)]">
                Select a curriculum
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Open a curriculum to manage modules and lessons.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Curriculum Structure
                </p>
                <h2 className="mt-2 text-2xl font-black text-[var(--ink)]">
                  {sel.name}
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  {sel.description || "No description"}
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="New module title"
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                />
                <button
                  type="button"
                  disabled={pending}
                  onClick={addModule}
                  className="h-11 shrink-0 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
                >
                  Add Module
                </button>
              </div>
              <div className="space-y-3">
                {modules.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
                  >
                    <div className="font-bold text-[var(--ink)]">
                      {m.sequence + 1}. {m.title}
                    </div>
                    <div className="mt-3 space-y-2">
                      {(lessons[m.id] || []).map((l) => (
                        <div
                          key={l.id}
                          className="rounded-xl bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] border border-[var(--line)]"
                        >
                          {l.sequence + 1}. {l.title}
                        </div>
                      ))}
                      {(lessons[m.id] || []).length === 0 && (
                        <div className="text-sm text-[var(--muted)]">
                          No lessons yet.
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        className={inputCls}
                        placeholder="New lesson title"
                        value={lessonTitle[m.id] ?? ""}
                        onChange={(e) =>
                          setLessonTitle((p) => ({
                            ...p,
                            [m.id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => addLesson(m.id)}
                        className="h-11 shrink-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-bold"
                      >
                        Add Lesson
                      </button>
                    </div>
                  </div>
                ))}
                {modules.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                    No modules yet. Add the first module above.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
