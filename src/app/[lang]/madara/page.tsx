import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { legacyPageToHref } from "@/lib/legacy-redirect";

export default function LegacyLearnerRedirectPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = typeof sp.page === "string" ? sp.page : undefined;
  return redirect(legacyPageToHref(page));
}
