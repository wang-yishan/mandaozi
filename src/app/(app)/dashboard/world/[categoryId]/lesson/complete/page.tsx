import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { redirect } from "next/navigation";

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
  return redirect(`/dashboard/world/${categoryId}`);
}
