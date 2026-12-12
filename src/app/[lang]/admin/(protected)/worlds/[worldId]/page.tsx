import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { WORLD_BUILDER_SECTIONS } from "@/modules/world-management/components/builder-shell/builder-sections";

export default function WorldBuilderOverviewPage(props: {
  params: Promise<{ worldId: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  params,
}: {
  params: Promise<{ worldId: string }>;
}) {
  const { worldId } = await params;
  const aggregate = await getCmsWorldAggregate(worldId);
  if (!aggregate) notFound();
  const { world, regions, locations, scenarios, npcs, quests, activities } = aggregate;

  const stats = [
    ["Regions", regions.length],
    ["Locations", locations.length],
    ["Scenarios", scenarios.length],
    ["NPCs", npcs.length],
    ["Quests", quests.length],
    ["Activities", activities.length],
  ] as const;

  return (
    <div className="min-w-0 max-w-full space-y-6">
      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-xl font-black tracking-tight">World Overview</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{world.description || "No description yet."}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-[var(--bg)] p-3 text-center">
              <p className="text-2xl font-black">{value}</p>
              <p className="text-xs text-[var(--muted)]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h3 className="text-lg font-bold">Builder Sections</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {WORLD_BUILDER_SECTIONS.map((s) => (
            <Link key={s.slug} href={`/admin/worlds/${worldId}/${s.slug}`} className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 hover:border-[var(--primary)]/30 transition">
              <p className="font-semibold">{s.label}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Open {s.label.toLowerCase()}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
