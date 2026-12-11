import { connection } from "next/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listCurricula } from "@/db/repositories/curriculum.repo";
import { CurriculumManager } from "@/modules/class-delivery/components/curriculum-manager";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const items = await listCurricula();
  return <CurriculumManager initial={items as any} />;
}
