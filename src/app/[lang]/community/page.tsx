import type { Metadata } from "next";
import { Suspense } from "react";
import { LandingNavbar } from "@/components/layout/landing-navbar";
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

export default function CommunityPage() {
  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <LandingNavbar />
      <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <Suspense fallback={<PageSkeleton />}>
          <CommunityDirectory />
        </Suspense>
      </section>
    </main>
  );
}
