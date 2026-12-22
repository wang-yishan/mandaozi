import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { DashboardCommunity } from "@/features/community";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "community" });
  const base = "/dashboard/community";
  return {
    title: t("preview.metaTitle"),
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default function Page() {
  return (
    <section className="px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <Suspense fallback={<PageSkeleton />}>
        <DashboardCommunity />
      </Suspense>
    </section>
  );
}
