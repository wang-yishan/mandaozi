import { and, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { db } from "@/db";
import { userQuests } from "@/db/schema";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";
import {
  getPlayerLocationById,
  getPlayerNpcById,
} from "@/modules/world-client/composition/world-data";
import { LocationDetailView } from "@/modules/world-client/ui/components/location/location-detail-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { worldRoutes } from "@/modules/world-client/utils/routes";
import { isWorldAccessible } from "@/modules/world-client/utils/world-progression";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; categoryId: string; locationId: string }> }): Promise<Metadata> {
  const { lang, categoryId, locationId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/world/${categoryId}/locations/${locationId}`;
  return { title: t("worldLocation"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page(props: {
  params: Promise<{ categoryId: string; locationId: string }>;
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
  params: Promise<{ categoryId: string; locationId: string }>;
}) {
  const { categoryId, locationId } = await params;
  const locale = await getLocale();
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect({ href: "/login", locale });

  const world = ctx!.worlds.find((w) => w.id === categoryId);
  if (!world) notFound();
  if (!isWorldAccessible(world, ctx!.progress, ctx!.worlds)) {
    redirect({ href: worldRoutes.explorer(), locale });
  }

  const found = await getPlayerLocationById(categoryId, locationId);
  if (!found) notFound();
  const npcs = (
    await Promise.all(
      found.location.scenario.npcIds.map((id) => getPlayerNpcById(id)),
    )
  ).filter((n): n is NonNullable<typeof n> => Boolean(n));

  return (
    <>
      <WorldProgressHydrator progress={ctx!.progress} />
      <LocationDetailView
        world={found.world}
        region={found.region}
        location={found.location}
        npcs={npcs}
        allWorlds={ctx!.worlds}
      />
    </>
  );
}
