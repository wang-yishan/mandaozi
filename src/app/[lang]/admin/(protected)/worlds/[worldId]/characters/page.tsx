import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { NpcsEditor } from "@/modules/world-management/components/characters/npcs-editor";


export default function WorldCharactersPage(props: {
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
        <h2 className="text-xl font-black tracking-tight">
          Characters & Dialogues
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Kelola NPC dan dialogue untuk skenario.
        </p>
      </div>
      <NpcsEditor worldId={worldId} initialNpcs={aggregate.npcs} />
    </div>
  );
}
