import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CommunityDirectory } from "@/features/community";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "community" });
  const base = "/community";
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

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <section className="max-w-[1280px] mx-auto pb-8">
        <CommunityDirectory />
      </section>
    </Suspense>
  );
}
