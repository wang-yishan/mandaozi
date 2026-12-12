import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { listMyEnrollmentsAction } from "@/modules/class-delivery/server/student-actions";

function statusTone(status?: string) {
  switch (status) {
    case "active":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "completed":
      return "bg-violet-500/15 text-violet-700 dark:text-violet-300";
    case "pending":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
    case "dropped":
    case "cancelled":
      return "bg-red-500/15 text-red-700 dark:text-red-300";
    default:
      return "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300";
  }
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/my-classes";
  return { title: t("myClasses"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const t = await getTranslations("dashboard");
  let enrollments: any[] = [];
  let error: string | null = null;
  try {
    enrollments = (await listMyEnrollmentsAction()) as any[];
  } catch (e) {
    error = e instanceof Error ? e.message : t("failedLoad");
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.14),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.10),transparent_40%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              <GraduationCap className="size-3.5" /> {t("learningSpace")}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
              {t("myClasses")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
              Access your enrolled classes, live sessions, materials,
              assignments, assessments, and certificate progress.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:w-[260px]">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/80 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                {t("enrolledLabel")}
              </div>
              <div className="mt-1 text-2xl font-black text-[var(--ink)]">
                {enrollments.length}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/80 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                {t("activeAccess")}
              </div>
              <div className="mt-1 text-2xl font-black text-[var(--ink)]">
                {
                  enrollments.filter(
                    (r: any) =>
                      r.enrollment?.status === "active" &&
                      r.enrollment?.accessGrantedAt,
                  ).length
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {enrollments.map((row: any) => {
          const e = row.enrollment;
          const hasAccess = e?.status === "active" && !!e?.accessGrantedAt;
          return (
            <Link
              key={e?.id ?? row.classId}
              href={`/dashboard/my-classes/${row.classId}`}
              className="group relative overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--primary)]/40 hover:shadow-lg hover:shadow-black/5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusTone(e?.status)}`}
                    >
                      {e?.status ?? t("unknown")}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${hasAccess ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300"}`}
                    >
                      <ShieldCheck className="size-3" />{" "}
                      {hasAccess ? t("accessGranted") : t("accessPending")}
                    </span>
                  </div>
                  <h2 className="mt-3 truncate text-xl font-black text-[var(--ink)]">
                    {row.className ?? row.classId}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {row.classCode ?? "No code"} · {row.classStatus ?? "class"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 text-[var(--muted)] transition group-hover:text-[var(--primary)]">
                  <ChevronRight className="size-5" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-[var(--bg)] px-3 py-2 text-[var(--muted)]">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <BookOpen className="size-3.5" /> {t("learnLabel")}
                  </div>
                  <div className="mt-0.5">{t("materialsLabelShort")}</div>
                </div>
                <div className="rounded-xl bg-[var(--bg)] px-3 py-2 text-[var(--muted)]">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <Calendar className="size-3.5" /> {t("liveLabel")}
                  </div>
                  <div className="mt-0.5">{t("sessionsLabel")}</div>
                </div>
                <div className="rounded-xl bg-[var(--bg)] px-3 py-2 text-[var(--muted)]">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <GraduationCap className="size-3.5" /> {t("goalLabel")}
                  </div>
                  <div className="mt-0.5">{t("certificateLabel")}</div>
                </div>
              </div>
            </Link>
          );
        })}

        {enrollments.length === 0 && !error ? (
          <div className="md:col-span-2 rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--muted)]">
              <BookOpen className="size-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[var(--ink)]">
              {t("noClassesYet")}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t("noClassesYetDesc")}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
