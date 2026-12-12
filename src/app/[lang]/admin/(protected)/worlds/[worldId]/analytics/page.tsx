import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { getWorldAnalytics } from "@/db/repositories/world-progress.repo";


export default function WorldAnalyticsPage(props: { params: Promise<{ worldId: string }> }) {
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
  const { quests, activities, locations, scenarios } = aggregate;
  let analytics = { rows: [] as any[], recent: [] as any[] };
  try { analytics = await getWorldAnalytics(worldId); } catch {}
  const byType = quests.reduce<Record<string, number>>((acc, q) => { acc[q.type] = (acc[q.type] ?? 0) + 1; return acc; }, {});
  const byKind = activities.reduce<Record<string, number>>((acc, a) => { acc[a.kind] = (acc[a.kind] ?? 0) + 1; return acc; }, {});
  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-black tracking-tight">Analytics</h2><p className="text-sm text-[var(--muted)]">Metrik konten dan event player dari database.</p></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h3 className="font-bold">Player Events (DB)</h3>
          <div className="mt-3 space-y-2">{analytics.rows.map((r:any) => <div key={r.eventType} className="flex justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"><span>{r.eventType}</span><span className="font-bold">{Number(r.count)} events · {Number(r.users)} users · {Number(r.exp)} EXP</span></div>)}{analytics.rows.length===0 && <p className="text-sm text-[var(--muted)]">Belum ada event player tercatat.</p>}</div>
        </div>
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h3 className="font-bold">Recent Events</h3>
          <div className="mt-3 space-y-2 max-h-72 overflow-auto">{analytics.recent.map((e:any) => <div key={e.id} className="rounded-xl bg-[var(--bg)] px-3 py-2 text-xs"><p className="font-semibold">{e.eventType} · {e.questId ?? e.activityId ?? e.worldId}</p><p className="text-[var(--muted)]">user {e.userId} · {new Date(e.createdAt).toLocaleString()}</p></div>)}{analytics.recent.length===0 && <p className="text-sm text-[var(--muted)]">No recent events.</p>}</div>
        </div>
      </div>
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
        <h3 className="font-bold">Quest Event Breakdown</h3>
        <div className="mt-3 space-y-2">{Object.entries(analytics.recent.reduce((acc:any, e:any) => { if(!e.questId) return acc; acc[e.questId]=(acc[e.questId]||0)+1; return acc; }, {})).map(([qid, count]: any) => <div key={qid} className="flex justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"><span>{quests.find((q)=>q.id===qid)?.title ?? qid}</span><span className="font-bold">{count} recent events</span></div>)}{analytics.recent.filter((e:any)=>e.questId).length===0 && <p className="text-sm text-[var(--muted)]">No quest events yet.</p>}</div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"><h3 className="font-bold">Quest Composition</h3><div className="mt-3 space-y-2">{Object.entries(byType).map(([k,v]) => <div key={k} className="flex justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"><span className="capitalize">{k}</span><span className="font-bold">{v}</span></div>)}{quests.length===0 && <p className="text-sm text-[var(--muted)]">No quests.</p>}</div></div>
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"><h3 className="font-bold">Activity Types</h3><div className="mt-3 space-y-2">{Object.entries(byKind).map(([k,v]) => <div key={k} className="flex justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"><span>{k}</span><span className="font-bold">{v}</span></div>)}{activities.length===0 && <p className="text-sm text-[var(--muted)]">No activities.</p>}</div></div>
      </div>
    </div>
  );
}
