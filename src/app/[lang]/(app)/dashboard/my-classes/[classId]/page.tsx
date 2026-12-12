import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { MyClassDelivery } from "@/modules/class-delivery/components/my-class-delivery";
import { getMyClassDeliveryAction } from "@/modules/class-delivery/server/student-actions";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; classId: string }> }): Promise<Metadata> {
  const { lang, classId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/my-classes/${classId}`;
  return { title: t("myClasses"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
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
const { classId } = await params;
  const t = await getTranslations("dashboard");
  try {
    const data = await getMyClassDeliveryAction(classId);
    if (!data.class) notFound();
    return (
      <div className="space-y-6 pb-8">
        <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.14),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.10),transparent_40%)]" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                <GraduationCap className="size-3.5" /> {t("myClasses")}
              </p>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                {data.class.name}
              </h1>
              <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
                {data.class.code} · {data.class.level} · {data.class.status}
              </p>
            </div>
            <Link
              href="/dashboard/my-classes"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)]/80 px-4 text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg)]"
            >
              <ArrowLeft className="size-4" /> {t("back")}
            </Link>
          </div>
        </section>

        <MyClassDelivery
          classId={classId}
          sessions={data.sessions as any}
          materials={data.materials as any}
          assignments={data.assignments as any}
          assessments={(data as any).assessments ?? []}
          assessmentResults={(data as any).assessmentResults ?? []}
          progress={data.progress as any}
          certificate={data.certificate as any}
        />
      </div>
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : t("failedToLoadClass");
    return (
      <div className="space-y-4 pb-8">
        <Link
          href="/dashboard/my-classes"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="size-4" /> {t("backToMyClasses")}
        </Link>
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {msg}
        </div>
      </div>
    );
  }
}
