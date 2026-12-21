import type { Metadata } from "next";
import { Suspense } from "react";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CommunityPreview } from "@/features/community";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "community" });
  const title = t("preview.metaTitle");
  const description = t("preview.metaDescription");
  const base = "/community-preview";
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default async function CommunityPreviewPage() {
  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <LandingNavbar />
      <section className="px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <Suspense fallback={<PageSkeleton />}>
          <CommunityPreview />
        </Suspense>
      </section>
    </main>
  );
}
