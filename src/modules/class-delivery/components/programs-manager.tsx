"use client";
import { useRouter } from "next/navigation";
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
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ProgramsManager({ initial }: { initial: Program[] }) {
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
        setErr(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
          Online Class
        </p>
        <h1 className="mt-2 text-2xl font-black text-[var(--ink)]">Programs</h1>
        <p className="text-sm text-[var(--muted)]">
          Manage intensive programs (top-level hierarchy).
        </p>
      </div>
      {err && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {err}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
          <h2 className="font-bold text-[var(--ink)]">
            {editing ? "Edit Program" : "Create Program"}
          </h2>
          <input
            className={inputCls}
            placeholder="Name"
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
          <textarea
            className={`${inputCls} min-h-[90px]`}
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
        <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--surface)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--bg)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-t border-[var(--line)]">
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                    {p.name}
                    <div className="text-xs font-normal text-[var(--muted)]">
                      {p.description}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{p.code}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">{p.status}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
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
                    colSpan={4}
                    className="px-4 py-8 text-center text-[var(--muted)]"
                  >
                    No programs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
