import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { WorldGeneralSettingsForm } from "@/modules/world-management/components/general-settings/world-general-settings-form";


export default function WorldSettingsPage(props: {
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
        <h2 className="text-xl font-black tracking-tight">General Settings</h2>
        <p className="text-sm text-[var(--muted)]">
          Konfigurasi identitas, tema, status dasar, dan requirement world.
        </p>
      </div>
      <WorldGeneralSettingsForm world={aggregate.world} />
    </div>
  );
}
