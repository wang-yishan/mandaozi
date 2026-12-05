import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listVocabulary } from "@/db/repositories/vocabulary.repo";
import { VocabReviewPage } from "@/modules/practice";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const vocab = await listVocabulary();
  return <VocabReviewPage vocab={vocab} />;
}
