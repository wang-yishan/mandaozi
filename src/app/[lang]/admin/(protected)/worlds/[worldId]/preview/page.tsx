import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { WorldPreviewPanel } from "@/modules/world-management/components/preview/world-preview-panel";


export default function WorldPreviewPage(props: {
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
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black tracking-tight">Preview World</h2>
        <p className="text-sm text-[var(--muted)]">
          Preview draft world dan jalankan validasi publish.
        </p>
      </div>
      <WorldPreviewPanel aggregate={aggregate} />
    </div>
  );
}
