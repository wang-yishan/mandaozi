"use client";

import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  adminDeleteNodeAction,
  adminReplaceEdgesAction,
  adminReplacePrerequisitesAction,
  adminUpdateRoadmapAction,
  adminUpsertNodeAction,
} from "@/app/actions/admin-roadmaps";
import type {
  RoadmapDef,
  RoadmapEdgeDef,
  RoadmapNodeDef,
} from "@/modules/roadmaps/types/roadmap";

type TabKey = "general" | "nodes" | "edges";

const CATEGORIES: RoadmapNodeDef["category"][] = [
  "foundation",
  "vocabulary",
  "grammar",
  "practice",
  "assessment",
  "milestone",
];

export function RoadmapEditorClient({ roadmap: initial }: { roadmap: RoadmapDef }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<TabKey>("general");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [worldCategoryId, setWorldCategoryId] = useState(initial.worldCategoryId ?? "");
  const [silabusText, setSilabusText] = useState(
    initial.silabus ? JSON.stringify(initial.silabus, null, 2) : "",
  );

  const [nodes, setNodes] = useState<RoadmapNodeDef[]>(initial.nodes);
  const [edges, setEdges] = useState<RoadmapEdgeDef[]>(initial.edges);

  const [nodeForm, setNodeForm] = useState<{
    id: string;
    title: string;
    description: string;
    category: RoadmapNodeDef["category"];
    estimatedDuration: string;
    lessonKind: "" | "lesson" | "practice" | "assessment";
    lessonLabel: string;
    lessonHref: string;
    posX: string;
    posY: string;
    sortOrder: string;
  } | null>(null);

  const [prereqNodeId, setPrereqNodeId] = useState<string>("");

  const [newEdge, setNewEdge] = useState({
    id: "",
    sourceNodeId: "",
    targetNodeId: "",
    kind: "main" as "main" | "branch",
  });

  function flash(msg: string, isErr = false) {
    if (isErr) {
      setError(msg);
      setSuccess(null);
    } else {
      setSuccess(msg);
      setError(null);
    }
    window.setTimeout(() => {
      setError(null);
      setSuccess(null);
    }, 4000);
  }

  function openNewNode() {
    const nextIdx = nodes.length;
    setNodeForm({
      id: "",
      title: "",
      description: "",
      category: "foundation",
      estimatedDuration: "10 min",
      lessonKind: "",
      lessonLabel: "",
      lessonHref: "",
      posX: "0",
      posY: String(nextIdx * 220),
      sortOrder: String(nextIdx),
    });
  }

  function openEditNode(n: RoadmapNodeDef) {
    const idx = nodes.findIndex((x) => x.id === n.id);
    setNodeForm({
      id: n.id,
      title: n.title,
      description: n.description,
      category: n.category,
      estimatedDuration: n.estimatedDuration,
      lessonKind: n.lessonInfo?.kind ?? "",
      lessonLabel: n.lessonInfo?.label ?? "",
      lessonHref: n.lessonInfo?.href ?? "",
      posX: String(n.position.x),
      posY: String(n.position.y),
      sortOrder: String(idx >= 0 ? idx : 0),
    });
  }

  function saveNode() {
    if (!nodeForm) return;
    const id = nodeForm.id.trim();
    if (!id || !nodeForm.title.trim() || !nodeForm.description.trim()) {
      flash("Node ID, Title, Description wajib diisi.", true);
      return;
    }
    const payload = {
      id,
      roadmapId: initial.id,
      title: nodeForm.title.trim(),
      description: nodeForm.description.trim(),
      category: nodeForm.category,
      estimatedDuration: nodeForm.estimatedDuration.trim() || "10 min",
      lessonKind: (nodeForm.lessonKind || null) as null | "lesson" | "practice" | "assessment",
      lessonLabel: nodeForm.lessonLabel.trim() || null,
      lessonHref: nodeForm.lessonHref.trim() || null,
      posX: Number(nodeForm.posX) || 0,
      posY: Number(nodeForm.posY) || 0,
      sortOrder: Number(nodeForm.sortOrder) || 0,
    };
    startTransition(async () => {
      try {
        await adminUpsertNodeAction(payload);
        setNodes((prev) => {
          const exists = prev.some((p) => p.id === id);
          const newNode: RoadmapNodeDef = {
            id,
            title: payload.title,
            description: payload.description,
            category: payload.category as RoadmapNodeDef["category"],
            estimatedDuration: payload.estimatedDuration,
            prerequisiteIds: exists ? (prev.find((p) => p.id === id)?.prerequisiteIds ?? []) : [],
            position: { x: payload.posX, y: payload.posY },
            ...(payload.lessonKind && payload.lessonLabel
              ? {
                  lessonInfo: {
                    kind: payload.lessonKind,
                    label: payload.lessonLabel,
                    ...(payload.lessonHref ? { href: payload.lessonHref } : {}),
                  },
                }
              : {}),
          };
          if (exists) {
            return prev.map((p) => (p.id === id ? { ...newNode, prerequisiteIds: p.prerequisiteIds } : p));
          }
          return [...prev, { ...newNode, prerequisiteIds: [] }];
        });
        setNodeForm(null);
        flash("Node tersimpan.");
        router.refresh();
      } catch (e) {
        flash(e instanceof Error ? e.message : "Gagal menyimpan node.", true);
      }
    });
  }

  function deleteNode(nodeId: string) {
    if (!confirm(`Hapus node "${nodeId}"? Prereq/edges terkait akan ikut terhapus (cascade).`)) return;
    startTransition(async () => {
      try {
        await adminDeleteNodeAction(initial.id, nodeId);
        setNodes((prev) => prev.filter((n) => n.id !== nodeId));
        setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
        flash("Node dihapus.");
        router.refresh();
      } catch (e) {
        flash(e instanceof Error ? e.message : "Gagal menghapus node.", true);
      }
    });
  }

  function saveGeneral() {
    startTransition(async () => {
      try {
        let silabusJson: string | null = null;
        if (silabusText.trim()) {
          JSON.parse(silabusText);
          silabusJson = silabusText;
        }
        await adminUpdateRoadmapAction(initial.id, {
          title: title.trim(),
          description: description.trim(),
          worldCategoryId: worldCategoryId.trim() || null,
          silabusJson,
        });
        flash("Roadmap tersimpan.");
        router.refresh();
      } catch (e) {
        flash(e instanceof Error ? e.message : "Gagal menyimpan roadmap (cek JSON silabus).", true);
      }
    });
  }

  function togglePrereq(targetPrereqId: string) {
    if (!prereqNodeId) return;
    if (prereqNodeId === targetPrereqId) return;
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== prereqNodeId) return n;
        const has = n.prerequisiteIds.includes(targetPrereqId);
        return {
          ...n,
          prerequisiteIds: has
            ? n.prerequisiteIds.filter((p) => p !== targetPrereqId)
            : [...n.prerequisiteIds, targetPrereqId],
        };
      }),
    );
  }

  function savePrereqs() {
    if (!prereqNodeId) {
      flash("Pilih node dulu.", true);
      return;
    }
    const node = nodes.find((n) => n.id === prereqNodeId);
    if (!node) return;
    startTransition(async () => {
      try {
        await adminReplacePrerequisitesAction(initial.id, prereqNodeId, node.prerequisiteIds);
        flash("Prerequisites tersimpan.");
        router.refresh();
      } catch (e) {
        flash(e instanceof Error ? e.message : "Gagal menyimpan prerequisites.", true);
      }
    });
  }

  function addEdge() {
    const id = newEdge.id.trim() || `e-${Date.now()}`;
    if (!newEdge.sourceNodeId || !newEdge.targetNodeId) {
      flash("Source dan Target wajib diisi.", true);
      return;
    }
    if (newEdge.sourceNodeId === newEdge.targetNodeId) {
      flash("Source dan Target tidak boleh sama.", true);
      return;
    }
    setEdges((prev) => [
      ...prev,
      { id, source: newEdge.sourceNodeId, target: newEdge.targetNodeId, kind: newEdge.kind },
    ]);
    setNewEdge({ id: "", sourceNodeId: "", targetNodeId: "", kind: "main" });
  }

  function removeEdge(edgeId: string) {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  }

  function saveEdges() {
    startTransition(async () => {
      try {
        await adminReplaceEdgesAction(
          initial.id,
          edges.map((e) => ({
            id: e.id,
            roadmapId: initial.id,
            sourceNodeId: e.source,
            targetNodeId: e.target,
            kind: (e.kind === "branch" ? "branch" : "main") as "main" | "branch",
          })),
        );
        flash("Edges tersimpan.");
        router.refresh();
      } catch (e) {
        flash(e instanceof Error ? e.message : "Gagal menyimpan edges.", true);
      }
    });
  }

  const selectedPrereqNode = useMemo(
    () => nodes.find((n) => n.id === prereqNodeId) ?? null,
    [nodes, prereqNodeId],
  );

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          {success}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {([
          ["general", "General"],
          ["nodes", "Nodes"],
          ["edges", "Edges & Prereq"],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition ${
              tab === k
                ? "bg-[var(--primary)] text-white"
                : "border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--bg)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="text-lg font-black">General</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Title</span>
              <input
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Description</span>
              <textarea
                className="min-h-[100px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">World Category ID (opsional)</span>
              <input
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={worldCategoryId}
                onChange={(e) => setWorldCategoryId(e.target.value)}
                placeholder="kosongkan jika tidak ada"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Silabus JSON (opsional)</span>
              <textarea
                className="min-h-[160px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono text-xs outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                value={silabusText}
                onChange={(e) => setSilabusText(e.target.value)}
                placeholder='{"objectives":[],"sections":[]}'
              />
              <p className="mt-1 text-xs text-[var(--muted)]">Isi JSON valid sesuai struktur RoadmapSilabusDef, atau kosongkan.</p>
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={saveGeneral}
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {isPending && <Loader2 size={16} className="animate-spin" />}
              <Save size={16} /> Simpan General
            </button>
          </div>
        </div>
      )}

      {tab === "nodes" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--muted)]">{nodes.length} node(s)</p>
            <button
              type="button"
              onClick={openNewNode}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white"
            >
              <Plus size={16} /> Tambah Node
            </button>
          </div>

          {nodeForm && (
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6">
              <h3 className="text-base font-black">{nodeForm.id && nodes.some((n) => n.id === nodeForm.id) ? "Edit Node" : "Node Baru"}</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">ID</span>
                  <input
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.id}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, id: e.target.value } : f))}
                    placeholder="node-id"
                    disabled={nodes.some((n) => n.id === nodeForm.id)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Category</span>
                  <select
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.category}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, category: e.target.value as RoadmapNodeDef["category"] } : f))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Title</span>
                  <input
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.title}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, title: e.target.value } : f))}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Description</span>
                  <textarea
                    className="min-h-[80px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.description}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, description: e.target.value } : f))}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Estimated Duration</span>
                  <input
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.estimatedDuration}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, estimatedDuration: e.target.value } : f))}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Sort Order</span>
                  <input
                    type="number"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.sortOrder}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, sortOrder: e.target.value } : f))}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Lesson Kind</span>
                  <select
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.lessonKind}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, lessonKind: e.target.value as "" | "lesson" | "practice" | "assessment" } : f))}
                  >
                    <option value="">(none)</option>
                    <option value="lesson">lesson</option>
                    <option value="practice">practice</option>
                    <option value="assessment">assessment</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Lesson Label</span>
                  <input
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.lessonLabel}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, lessonLabel: e.target.value } : f))}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Lesson Href</span>
                  <input
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.lessonHref}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, lessonHref: e.target.value } : f))}
                    placeholder="/dashboard/practice/..."
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Pos X</span>
                  <input
                    type="number"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.posX}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, posX: e.target.value } : f))}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Pos Y</span>
                  <input
                    type="number"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                    value={nodeForm.posY}
                    onChange={(e) => setNodeForm((f) => (f ? { ...f, posY: e.target.value } : f))}
                  />
                </label>
              </div>
              <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setNodeForm(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-bold"
                  disabled={isPending}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={saveNode}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {isPending && <Loader2 size={16} className="animate-spin" />}
                  Simpan Node
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-[24px] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[var(--line)] text-xs uppercase tracking-wide text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Pos</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((n) => (
                  <tr key={n.id} className="border-b border-[var(--line)] last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{n.id}</td>
                    <td className="px-4 py-3 font-medium">{n.title}</td>
                    <td className="px-4 py-3">{n.category}</td>
                    <td className="px-4 py-3">{n.estimatedDuration}</td>
                    <td className="px-4 py-3 text-xs text-[var(--muted)]">{n.position.x}, {n.position.y}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditNode(n)}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--bg)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNode(n.id)}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-500/10 dark:text-red-300"
                          disabled={isPending}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {nodes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--muted)]">
                      Belum ada node.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "edges" && (
        <div className="space-y-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6">
            <h2 className="text-lg font-black">Prerequisites (per Node)</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Pilih node, lalu centang node yang menjadi prerequisite-nya.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Node</span>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                  value={prereqNodeId}
                  onChange={(e) => setPrereqNodeId(e.target.value)}
                >
                  <option value="">-- pilih node --</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>{n.title} ({n.id})</option>
                  ))}
                </select>
              </label>
            </div>
            {selectedPrereqNode && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                  Prerequisites untuk: {selectedPrereqNode.title}
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {nodes
                    .filter((n) => n.id !== selectedPrereqNode.id)
                    .map((n) => {
                      const checked = selectedPrereqNode.prerequisiteIds.includes(n.id);
                      return (
                        <label
                          key={n.id}
                          className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePrereq(n.id)}
                          />
                          <span className="truncate">{n.title}</span>
                        </label>
                      );
                    })}
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={savePrereqs}
                    disabled={isPending}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {isPending && <Loader2 size={16} className="animate-spin" />}
                    Simpan Prerequisites
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6">
            <h2 className="text-lg font-black">Edges</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Edge ID</span>
                <input
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                  value={newEdge.id}
                  onChange={(e) => setNewEdge((s) => ({ ...s, id: e.target.value }))}
                  placeholder="auto jika kosong"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Source</span>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                  value={newEdge.sourceNodeId}
                  onChange={(e) => setNewEdge((s) => ({ ...s, sourceNodeId: e.target.value }))}
                >
                  <option value="">-- pilih --</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>{n.id}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Target</span>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                  value={newEdge.targetNodeId}
                  onChange={(e) => setNewEdge((s) => ({ ...s, targetNodeId: e.target.value }))}
                >
                  <option value="">-- pilih --</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>{n.id}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Kind</span>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                  value={newEdge.kind}
                  onChange={(e) => setNewEdge((s) => ({ ...s, kind: e.target.value as "main" | "branch" }))}
                >
                  <option value="main">main</option>
                  <option value="branch">branch</option>
                </select>
              </label>
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={addEdge}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-bold hover:bg-[var(--bg)]"
              >
                <Plus size={16} /> Tambah Edge (lokal)
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[var(--line)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Source</th>
                    <th className="px-3 py-2">Target</th>
                    <th className="px-3 py-2">Kind</th>
                    <th className="px-3 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {edges.map((e) => (
                    <tr key={e.id} className="border-b border-[var(--line)] last:border-0">
                      <td className="px-3 py-2 font-mono text-xs">{e.id}</td>
                      <td className="px-3 py-2">{e.source}</td>
                      <td className="px-3 py-2">{e.target}</td>
                      <td className="px-3 py-2">{e.kind ?? "main"}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeEdge(e.id)}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-red-500/30 px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-500/10 dark:text-red-300"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                  {edges.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-[var(--muted)]">
                        Belum ada edge.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={saveEdges}
                disabled={isPending}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {isPending && <Loader2 size={16} className="animate-spin" />}
                Simpan Edges
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
