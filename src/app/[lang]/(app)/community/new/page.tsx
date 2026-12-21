import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CreateCommunityForm } from "@/features/community";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "community" });
  const base = "/community/new";
  return {
    title: t("createTitle"),
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default async function Page() {
  const t = await getTranslations("community");
  return (
    <Suspense fallback={<PageSkeleton />}>
      <section className="max-w-[860px] mx-auto space-y-5 pb-8">
        <Link
          href="/community"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="size-4" /> {t("backToList")}
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            {t("title")}
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
            {t("createTitle")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
            {t("createSubtitle")}
          </p>
        </div>
        <CreateCommunityForm />
      </section>
    </Suspense>
  );
}
