import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import {
  listAssignableAdmins,
  listAssignableStudents,
  listClassesForAdmin,
} from "@/db/repositories/classes.repo";
import { listCurricula } from "@/db/repositories/curriculum.repo";
import { listBatches, listPrograms } from "@/db/repositories/programs.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { ClassesManager } from "@/modules/classes/components/classes-manager";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = "/admin/online-class/classes";
  return {
    title: t("title"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function AdminClassBatchPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await getCurrentAdmin();
  const [classes, admins, students, programs, batches, curricula] =
    await Promise.all([
      listClassesForAdmin(),
      listAssignableAdmins(),
      listAssignableStudents(),
      listPrograms(),
      listBatches(),
      listCurricula(),
    ]);

  return (
    <div className="space-y-6">
      <ClassesManager
        initialClasses={classes}
        assignableAdmins={admins}
        assignableStudents={students}
        programs={programs as any}
        batches={batches as any}
        curricula={curricula as any}
      />
    </div>
  );
}
