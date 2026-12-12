import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { ChevronLeft, Globe } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { WorldBuilderHeaderActions } from "@/modules/world-management/components/builder-shell/world-builder-header-actions";
import { WorldBuilderMobileNav } from "@/modules/world-management/components/builder-shell/world-builder-mobile-nav";
import { WorldBuilderNav } from "@/modules/world-management/components/builder-shell/world-builder-nav";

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

export default function WorldBuilderLayout(props: {
  children: React.ReactNode;
  params: Promise<{ worldId: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ worldId: string }>;
}) {
  const { worldId } = await params;
  let aggregate: Awaited<ReturnType<typeof getCmsWorldAggregate>> = null;
  let loadError: string | null = null;
  try {
    aggregate = await getCmsWorldAggregate(worldId);
  } catch (error) {
    loadError = error instanceof Error ? error.message : String(error);
  }

  if (!loadError && !aggregate) notFound();
  const world = aggregate?.world;

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <div className="mb-4">
        <Link
          href="/admin/worlds"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ChevronLeft size={16} /> Worlds Management
        </Link>
      </div>

      <header className="mb-6 min-w-0 overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
              <Globe size={14} className="text-[var(--primary)]" />
              World Builder
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-2xl font-black tracking-tight sm:text-3xl">
                {world ? `${world.icon} ${world.name}` : "World Builder"}
              </h1>
              {world && (
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusClass(world.contentStatus)}`}
                >
                  {world.contentStatus}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {world?.subtitle ||
                world?.slug ||
                "Configure world content, structure, and publish flow."}
            </p>
          </div>
          {world && (
            <WorldBuilderHeaderActions
              worldId={world.id}
              status={world.contentStatus}
            />
          )}
        </div>
      </header>

      {loadError ? (
        <div className="rounded-[24px] border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-800 dark:text-amber-200">
          <p className="font-bold">Gagal memuat world.</p>
          <p className="mt-1 break-words">{loadError}</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="hidden min-w-0 max-w-full rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow-card)] lg:sticky lg:top-6 lg:block lg:self-start">
              <WorldBuilderNav worldId={worldId} />
            </aside>
            <div className="min-w-0 max-w-full">{children}</div>
          </div>
          <WorldBuilderMobileNav worldId={worldId} />
        </>
      )}
    </div>
  );
}
