"use client";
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
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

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
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
          Online Class
        </p>
        <h1 className="mt-2 text-2xl font-black text-[var(--ink)]">
          Curriculum
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Manage curricula, modules, and lessons (ERD foundation).
        </p>
      </div>
      {err && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {err}
        </div>
      )}
      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
            <h2 className="font-bold text-[var(--ink)]">
              {editing ? "Edit Curriculum" : "Create Curriculum"}
            </h2>
            <input
              className={inputCls}
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <textarea
              className={`${inputCls} min-h-[80px]`}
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
                className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
              >
                {pending ? "Saving..." : editing ? "Save" : "Create"}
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
          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--bg)] text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">Curriculum</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--line)]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--ink)]">
                        {c.name}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {c.status}
                      </div>
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        type="button"
                        onClick={() => loadCurriculum(c)}
                        className="rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={2}
                      className="px-4 py-8 text-center text-[var(--muted)]"
                    >
                      No curricula.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
          {!sel ? (
            <p className="text-sm text-[var(--muted)]">
              Select a curriculum to manage modules and lessons.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-black text-[var(--ink)]">
                  {sel.name}
                </h2>
                <p className="text-sm text-[var(--muted)]">{sel.description}</p>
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
                    className="rounded-xl border border-[var(--line)] p-3"
                  >
                    <div className="font-semibold text-[var(--ink)]">
                      {m.sequence + 1}. {m.title}
                    </div>
                    <div className="mt-2 space-y-1">
                      {(lessons[m.id] || []).map((l) => (
                        <div
                          key={l.id}
                          className="rounded-lg bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                        >
                          {l.sequence + 1}. {l.title}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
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
                        className="h-11 shrink-0 rounded-xl border border-[var(--line)] px-4 text-sm font-bold"
                      >
                        Add Lesson
                      </button>
                    </div>
                  </div>
                ))}
                {modules.length === 0 && (
                  <p className="text-sm text-[var(--muted)]">No modules yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
