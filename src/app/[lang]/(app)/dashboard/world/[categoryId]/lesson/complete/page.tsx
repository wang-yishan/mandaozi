import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";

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
  redirect({ href: `/dashboard/world/${categoryId}`, locale });
  return null;
}
