import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ExternalLink,
  Layers3,
  Users,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { connection } from "next/server";
import { getLocale, getTranslations } from "@/i18n/server";
import { notFound } from "next/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { ReactNode } from "react";
import { listAssignmentsByClass } from "@/db/repositories/assignments.repo";
import {
  getClassDetailForAdmin,
  getClassPreviewDetail,
} from "@/db/repositories/classes.repo";
import { listEnrollmentsByClass } from "@/db/repositories/enrollments.repo";
import { listMaterialsByClass } from "@/db/repositories/materials.repo";
import {
  getGraduationRequirements,
  listCertificatesByClass,
  listClassAssessments,
  listClassProgress,
} from "@/db/repositories/progress.repo";
import {
  listSchedulesByClass,
  listSessionsByClass,
} from "@/db/repositories/sessions.repo";
import { ClassAssessmentsManager } from "@/features/classes/components/class-assessments-manager";
import { ClassAssignmentsManager } from "@/features/classes/components/class-assignments-manager";
import { ClassEnrollmentManager } from "@/features/classes/components/class-enrollment-manager";
import { ClassMaterialsManager } from "@/features/classes/components/class-materials-manager";
import { ClassPreviewDetail } from "@/features/classes/components/class-preview-detail";
import { ClassProgressManager } from "@/features/classes/components/class-progress-manager";
import { ClassSchedulesManager } from "@/features/classes/components/class-schedules-manager";
import { ClassSessionsManager } from "@/features/classes/components/class-sessions-manager";

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/70 p-4">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-lg font-black text-[var(--ink)]">{value}</div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; classId: string }> }) {
  const { lang, classId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = `/admin/online-class/classes/${classId}`;
  return {
    title: t("classDetail"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page(props: {
  params: Promise<{ classId: string }>;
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
  params: Promise<{ classId: string }>;
}) {
  await connection();
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("classes");
  const { classId } = await params;
  const [
    cls,
    enrollments,
    sessions,
    materials,
    assignments,
    gradReq,
    progressRows,
    certs,
    assessments,
    schedules,
    preview,
  ] = await Promise.all([
    getClassDetailForAdmin(classId),
    listEnrollmentsByClass(classId),
    listSessionsByClass(classId),
    listMaterialsByClass(classId),
    listAssignmentsByClass(classId),
    getGraduationRequirements(classId),
    listClassProgress(classId),
    listCertificatesByClass(classId),
    listClassAssessments(classId),
    listSchedulesByClass(classId),
    getClassPreviewDetail(classId),
  ]);
  if (!cls) notFound();

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.10),transparent_40%)]" />
        <div className="relative space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                {t("classDetail")}
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--ink)]">
                {cls.name}
              </h1>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {cls.code} · {cls.level} · {cls.status}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/class/${cls.id}`}
                target="_blank"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)]/80 px-4 text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                <ExternalLink className="size-4" /> {t("sharePreview")}
              </Link>
              <Link
                href="/admin/online-class/classes"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)]/80 px-4 text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                <ArrowLeft className="size-4" /> {t("backToList")}
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={<Users className="size-3.5" />}
              label={t("students")}
              value={`${cls.enrolledCount}/${cls.maxStudentCapacity}`}
            />
            <Stat
              icon={<Calendar className="size-3.5" />}
              label={t("sessionsLabel")}
              value={`${sessions.length}`}
            />
            <Stat
              icon={<BookOpen className="size-3.5" />}
              label={t("materials")}
              value={`${materials.length}`}
            />
            <Stat
              icon={<Layers3 className="size-3.5" />}
              label={t("assignmentsLabel")}
              value={`${assignments.length}`}
            />
          </div>
        </div>
      </section>

      {preview ? (
        <ClassPreviewDetail data={preview} shareUrl={`/class/${cls.id}`} locale={locale} />
      ) : null}

      <ClassEnrollmentManager classId={cls.id} initial={enrollments as any} />
      <ClassSchedulesManager classId={cls.id} initial={schedules as any} />
      <ClassSessionsManager
        classId={cls.id}
        initialSessions={sessions as any}
        enrollments={enrollments as any}
      />
      <ClassMaterialsManager classId={cls.id} initial={materials as any} />
      <ClassAssignmentsManager classId={cls.id} initial={assignments as any} />
      <ClassAssessmentsManager
        classId={cls.id}
        initial={assessments as any}
        enrollments={enrollments as any}
      />
      <ClassProgressManager
        classId={cls.id}
        initialReq={gradReq as any}
        initialRows={progressRows as any}
        initialCerts={certs as any}
      />
    </div>
  );
}
