import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { QuestCompleteView } from "@/modules/world-client/ui/components/quest/quest-complete-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";
import {
  getPlayerQuestById,
  getPlayerQuestsByLocationId,
} from "@/modules/world-client/composition/world-data";
import { worldRoutes } from "@/modules/world-client/utils/routes";
import { isWorldAccessible } from "@/modules/world-client/utils/world-progression";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; categoryId: string; questId: string }> }): Promise<Metadata> {
  const { lang, categoryId, questId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/world/${categoryId}/quests/${questId}/complete`;
  return { title: t("questComplete"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page(props: {
  params: Promise<{ categoryId: string; questId: string }>;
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
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  const locale = await getLocale();
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect({ href: "/login", locale });

  const world = ctx!.worlds.find((w) => w.id === categoryId);
  if (!world) notFound();
  if (!isWorldAccessible(world, ctx!.progress, ctx!.worlds)) {
    redirect({ href: worldRoutes.explorer(), locale });
  }

  const quest = await getPlayerQuestById(questId);
  if (!quest || quest.worldId !== categoryId) notFound();
  const locationQuests = await getPlayerQuestsByLocationId(quest.locationId);

  return (
    <>
      <WorldProgressHydrator progress={ctx!.progress} />
      <QuestCompleteView
        worldId={categoryId}
        quest={quest}
        locationQuests={locationQuests}
        allWorlds={ctx!.worlds}
      />
    </>
  );
}
