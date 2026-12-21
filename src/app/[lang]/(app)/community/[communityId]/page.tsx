import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CommunityDetail } from "@/features/community";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; communityId: string }>;
}): Promise<Metadata> {
  const { lang, communityId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "community" });
  const base = `/community/${communityId}`;
  return {
    title: t("title"),
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <section className="max-w-[1100px] mx-auto">
        <CommunityDetail communityId={communityId} />
      </section>
    </Suspense>
  );
}
