import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldMapView } from "@/modules/world-client/ui/components/map/world-map-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";
import { worldRoutes } from "@/modules/world-client/utils/routes";
import { isWorldAccessible } from "@/modules/world-client/utils/world-progression";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; categoryId: string }> }): Promise<Metadata> {
  const { lang, categoryId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/world/${categoryId}`;
  return { title: t("world"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page(props: {
  params: Promise<{ categoryId: string }>;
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
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const locale = await getLocale();
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect({ href: "/login", locale });

  const world = ctx!.worlds.find((w) => w.id === categoryId);
  if (!world) notFound();

  // DB/auth authoritative guard: locked worlds cannot be opened directly.
  if (!isWorldAccessible(world, ctx!.progress, ctx!.worlds)) {
    redirect({ href: worldRoutes.explorer(), locale });
  }

  return (
    <>
      <WorldProgressHydrator progress={ctx!.progress} />
      <WorldMapView world={world} allWorlds={ctx!.worlds} />
    </>
  );
}
