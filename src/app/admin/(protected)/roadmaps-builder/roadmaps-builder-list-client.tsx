"use client";

import { Loader2, Map as MapIcon, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  adminCreateRoadmapAction,
  adminDeleteRoadmapAction,
} from "@/app/actions/admin-roadmaps";
import type { AdminRoadmapListItem } from "@/db/repositories/roadmaps.repo";

export function RoadmapsBuilderListClient({
  initialItems,
}: {
  initialItems: AdminRoadmapListItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [isPending, startTransition] = useTransition();
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: "",
    title: "",
    description: "",
    sortOrder: 0,
    worldCategoryId: "",
  });

  function resetForm() {
    setForm({ id: "", title: "", description: "", sortOrder: 0, worldCategoryId: "" });
    setError(null);
  }

  function onCreate() {
    setError(null);
    const id = form.id.trim();
    const title = form.title.trim();
    const description = form.description.trim();
    if (!id || !title || !description) {
      setError("ID, Title, dan Description wajib diisi.");
      return;
    }
    startTransition(async () => {
      try {
        await adminCreateRoadmapAction({
          id,
          title,
          description,
          sortOrder: Number(form.sortOrder) || 0,
          worldCategoryId: form.worldCategoryId.trim() || null,
        });
        resetForm();
        setShowCreate(false);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal membuat roadmap.");
      }
    });
  }

  function onDelete(id: string, title: string) {
    if (!confirm(`Hapus roadmap "${title}"? Ini akan menghapus nodes/edges/prereq terkait.`)) return;
    setError(null);
    startTransition(async () => {
      try {
        await adminDeleteRoadmapAction(id);
        setItems((prev) => prev.filter((x) => x.id !== id));
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal menghapus roadmap.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted)]">
          {items.length} roadmap{items.length === 1 ? "" : "s"}
        </p>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowCreate((v) => !v);
          }}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:opacity-95 sm:w-auto"
        >
          <Plus size={16} />
          Buat Roadmap
        </button>
      </div>

      {showCreate && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="text-lg font-black">Buat Roadmap Baru</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                ID (slug)
              </span>
              <input
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={form.id}
                onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
                placeholder="contoh: hsk1-foundation"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                Sort Order
              </span>
              <input
                type="number"
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))
                }
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                Title
              </span>
              <input
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Judul roadmap"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                Description
              </span>
              <textarea
                className="min-h-[88px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Deskripsi singkat"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                World Category ID (opsional)
              </span>
              <input
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={form.worldCategoryId}
                onChange={(e) => setForm((f) => ({ ...f, worldCategoryId: e.target.value }))}
                placeholder="kosongkan jika tidak ada"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setShowCreate(false);
                resetForm();
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-bold"
              disabled={isPending}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onCreate}
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {isPending && <Loader2 size={16} className="animate-spin" />}
              Simpan
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <section className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <MapIcon size={22} />
          </div>
          <p className="font-bold">Belum ada roadmap</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Buat roadmap pertama untuk mulai mengelola node dan alur belajar.
          </p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((r) => (
            <div
              key={r.id}
              className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-bold">{r.title}</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                    ID: {r.id}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)]">
                  #{r.sortOrder}
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-[var(--muted)]">
                {r.description || "No description."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                <span className="rounded-full border border-[var(--line)] px-2 py-0.5">
                  {r.nodeCount} nodes
                </span>
                <span className="rounded-full border border-[var(--line)] px-2 py-0.5">
                  {r.edgeCount} edges
                </span>
                {r.hasSilabus && (
                  <span className="rounded-full border border-[var(--line)] px-2 py-0.5">
                    silabus
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href={`/admin/roadmaps-builder/${r.id}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-bold hover:bg-[var(--bg)]"
                >
                  <Pencil size={16} /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => onDelete(r.id, r.title)}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-red-500/30 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-500/10 disabled:opacity-60 dark:text-red-300"
                >
                  <Trash2 size={16} /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
