import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  CATALOG,
  FeatureDetailView,
  getP3Placeholder,
} from "@/features/catalog";

export default function Page(props: {
  params: Promise<{ featureId: string }>;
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
  params: Promise<{ featureId: string }>;
}) {
  const { featureId } = await params;
  const inCatalog = CATALOG.some((c) => c.id === featureId);
  const isP3 = !!getP3Placeholder(featureId);
  if (!inCatalog && !isP3) notFound();
  return <FeatureDetailView featureId={featureId} />;
}
