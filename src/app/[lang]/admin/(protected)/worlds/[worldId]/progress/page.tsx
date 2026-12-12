import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { getWorldAnalytics } from "@/db/repositories/world-progress.repo";


export default function WorldProgressPage(props: { params: Promise<{ worldId: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  const aggregate = await getCmsWorldAggregate(worldId);
  if (!aggregate) notFound();
  const { world, regions, locations, quests, activities } = aggregate;
  let analytics = { rows: [] as any[], recent: [] as any[] };
  try { analytics = await getWorldAnalytics(worldId); } catch {}
  const totalEvents = analytics.rows.reduce((n:any,r:any)=>n+Number(r.count||0),0);
  const uniqueUsers = analytics.rows.reduce((n:any,r:any)=>Math.max(n,Number(r.users||0)),0);
  const totalExp = analytics.rows.reduce((n:any,r:any)=>n+Number(r.exp||0),0);
  const requiredObjectives = aggregate.objectives.filter((o) => o.required).length;
  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-black tracking-tight">User Progress</h2><p className="text-sm text-[var(--muted)]">Agregat progres player dari event DB dan struktur konten.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Content Status", world.contentStatus], ["Unique Users (events)", uniqueUsers], ["Total Events", totalEvents], ["EXP Awarded (events)", totalExp], ["Regions", regions.length], ["Locations", locations.length], ["Quests", quests.length], ["Activities", activities.length], ["Required Objectives", requiredObjectives], ["Published At", world.publishedAt ? new Date(world.publishedAt).toLocaleString() : "-"]].map(([label, value]) => (
          <div key={String(label)} className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"><p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{label}</p><p className="mt-2 text-xl font-black capitalize">{String(value)}</p></div>
        ))}
      </div>
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h3 className="text-lg font-bold">Event Breakdown</h3>
        <div className="mt-3 space-y-2">{analytics.rows.map((r:any)=><div key={r.eventType} className="flex justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"><span>{r.eventType}</span><span className="font-bold">{Number(r.count)} events · {Number(r.users)} users</span></div>)}{analytics.rows.length===0 && <p className="text-sm text-[var(--muted)]">Belum ada event player tercatat. Event akan muncul setelah player runtime mengirim progres ke server.</p>}</div>
      </div>
    </div>
  );
}
