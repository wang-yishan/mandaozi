import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { Globe, Plus, Settings2 } from "lucide-react";
import Link from "next/link";
import { listCmsWorlds } from "@/db/repositories/world-cms.repo";


function statusClass(status: string) {
  switch (status) {
    case "published":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "preview":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "archived":
      return "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300";
    default:
      return "bg-[var(--primary-soft)] text-[var(--primary)]";
  }
}

export default function AdminWorldsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  let worlds: Awaited<ReturnType<typeof listCmsWorlds>> = [];
  let loadError: string | null = null;
  try {
    worlds = await listCmsWorlds();
  } catch (error) {
    loadError = error instanceof Error ? error.message : String(error);
  }

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            <Globe size={14} className="text-[var(--primary)]" />
            Admin
          </div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            Worlds Management
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Kelola world, region, quest, activity, reward, dan publish flow.
          </p>
        </div>
        <Link
          href="/admin/worlds/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:opacity-95"
        >
          <Plus size={16} />
          Create World
        </Link>
      </header>

      {loadError ? (
        <div className="rounded-[24px] border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-800 dark:text-amber-200">
          <p className="font-bold">World CMS database belum siap.</p>
          <p className="mt-1 break-words">{loadError}</p>
          <p className="mt-2">
            Jalankan migrasi/push schema database, lalu refresh halaman ini.
          </p>
        </div>
      ) : worlds.length === 0 ? (
        <section className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <Globe size={22} />
          </div>
          <p className="font-bold">Belum ada world</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Buat world pertama untuk mulai mengisi region, location, scenario,
            quest, dan activity.
          </p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {worlds.map((world) => (
            <Link
              key={world.id}
              href={`/admin/worlds/${world.id}/settings`}
              className="group rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] transition hover:border-[var(--primary)]/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--primary-soft)] text-2xl">
                    {world.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{world.name}</p>
                    <p className="truncate text-sm text-[var(--muted)]">
                      {world.subtitle || world.slug}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusClass(world.contentStatus)}`}
                >
                  {world.contentStatus}
                </span>
              </div>
              <p className="mt-4 line-clamp-2 text-sm text-[var(--muted)]">
                {world.description || "No description."}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Order {world.order}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                  <Settings2 size={14} /> Open Builder
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
