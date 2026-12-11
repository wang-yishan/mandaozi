import { connection } from "next/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listBatches, listPrograms } from "@/db/repositories/programs.repo";
import { BatchesManager } from "@/modules/class-delivery/components/batches-manager";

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
