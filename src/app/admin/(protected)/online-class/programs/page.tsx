import { connection } from "next/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listPrograms } from "@/db/repositories/programs.repo";
import { ProgramsManager } from "@/modules/class-delivery/components/programs-manager";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const items = await listPrograms();
  return <ProgramsManager initial={items as any} />;
}
