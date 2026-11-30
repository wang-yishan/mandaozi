"use client";

import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createWorldAdminAction } from "@/modules/world-admin/server/actions";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function NewWorldPage() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    subtitle: "",
    theme: "default",
    description: "",
    coverGradient: "from-[#4f46e5]/20 via-[#818cf8]/10 to-[#f5f7fb]",
    coverAccent: "#4f46e5",
    icon: "🌍",
    order: 0,
    totalExp: 0,
    unlockRequirements: [],
    completionRequirements: [],
  });

  return (
    <div className="mx-auto max-w-3xl text-[var(--ink)]">
      <header className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
          <Globe size={14} className="text-[var(--primary)]" /> Worlds
          Management
        </div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Create World
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Buat draft world baru, lalu lanjut ke builder.
        </p>
      </header>

      <form
        className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          startTransition(async () => {
            try {
              const world = await createWorldAdminAction(form);
              if (world?.id) router.push(`/admin/worlds/${world.id}/settings`);
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Failed to create world",
              );
            }
          });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Name</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((f) => ({ ...f, name, slug: f.slug || slugify(name) }));
              }}
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Slug</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.slug}
              onChange={(e) =>
                setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
              }
              required
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Subtitle</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.subtitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, subtitle: e.target.value }))
              }
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Theme</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.theme}
              onChange={(e) =>
                setForm((f) => ({ ...f, theme: e.target.value }))
              }
            />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="font-semibold">Description</span>
          <textarea
            className="min-h-[96px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-4">
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Icon</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.icon}
              onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Order</span>
            <input
              type="number"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.order}
              onChange={(e) =>
                setForm((f) => ({ ...f, order: Number(e.target.value) }))
              }
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Total EXP</span>
            <input
              type="number"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.totalExp}
              onChange={(e) =>
                setForm((f) => ({ ...f, totalExp: Number(e.target.value) }))
              }
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold">Accent</span>
            <input
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
              value={form.coverAccent}
              onChange={(e) =>
                setForm((f) => ({ ...f, coverAccent: e.target.value }))
              }
            />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="font-semibold">
            Cover Gradient (Tailwind classes)
          </span>
          <input
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2"
            value={form.coverGradient}
            onChange={(e) =>
              setForm((f) => ({ ...f, coverGradient: e.target.value }))
            }
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            {pending ? "Creating..." : "Create World"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/worlds")}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-bold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
