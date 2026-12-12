import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { ArrowLeft, Map as MapIcon } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getRoadmapById } from "@/db/repositories/roadmaps.repo";
import { RoadmapEditorClient } from "./roadmap-editor-client";

export default function AdminRoadmapEditorPage(props: {
  params: Promise<{ roadmapId: string }>;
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
  params: Promise<{ roadmapId: string }>;
}) {
  await connection();
  const { roadmapId } = await params;
  const roadmap = await getRoadmapById(roadmapId);
  if (!roadmap) notFound();

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Link
            href="/admin/roadmaps-builder"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-bold hover:bg-[var(--surface)]"
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            <MapIcon size={14} className="text-[var(--primary)]" />
            Admin / Roadmaps Builder
          </span>
        </div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Edit Roadmap
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)] break-words">
          {roadmap.title} <span className="text-[var(--muted)]">({roadmap.id})</span>
        </p>
      </header>

      <RoadmapEditorClient roadmap={roadmap} />
    </div>
  );
}
