import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldProgressView } from "@/modules/world-client/ui/components/progress/world-progress-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { UserQuestLog } from "@/modules/world-client/ui/components/progress/user-quest-log";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/world/progress";
  return { title: t("worldProgress"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const locale = await getLocale();
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect({ href: "/login", locale });
  return (
    <>
      <WorldProgressHydrator progress={ctx!.progress} />
      <WorldProgressView worlds={ctx!.worlds} />
      <div className="mx-auto mt-6 max-w-[1100px]">
        <UserQuestLog />
      </div>
    </>
  );
}
