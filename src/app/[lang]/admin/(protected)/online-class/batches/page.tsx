import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listBatches, listPrograms } from "@/db/repositories/programs.repo";
import { BatchesManager } from "@/modules/class-delivery/components/batches-manager";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = "/admin/online-class/batches";
  return { title: t("batch"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const [items, programs] = await Promise.all([listBatches(), listPrograms()]);
  return <BatchesManager initial={items as any} programs={programs as any} />;
}
