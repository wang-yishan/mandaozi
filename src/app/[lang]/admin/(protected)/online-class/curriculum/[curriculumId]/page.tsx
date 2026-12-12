import { Link } from "@/i18n/navigation";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurriculumById } from "@/db/repositories/curriculum.repo";
import { CurriculumContentMdx } from "@/modules/class-delivery/components/curriculum-content-mdx";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; curriculumId: string }> }): Promise<Metadata> {
  const { lang, curriculumId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = `/admin/online-class/curriculum/${curriculumId}`;
  return { title: t("curriculum"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default async function Page({
  params,
}: {
  params: Promise<{ curriculumId: string }>;
}) {
  await connection();
  const { curriculumId } = await params;
  const t = await getTranslations("classes");
  const curriculum = await getCurriculumById(curriculumId);
  if (!curriculum) notFound();

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
            {t("curriculum")}
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[var(--ink)]">
            {curriculum.name}
          </h1>
          {curriculum.description ? (
            <p className="mt-2 text-sm text-[var(--muted)] whitespace-pre-wrap">
              {curriculum.description}
            </p>
          ) : null}
        </div>
        <Link
          href="/admin/online-class/curriculum"
          className="inline-flex h-10 items-center rounded-xl border border-[var(--line)] px-4 text-sm font-semibold"
        >
          {t("backToList")}
        </Link>
      </div>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
          MDX Content
        </div>
        <CurriculumContentMdx source={curriculum.content ?? ""} />
      </section>
    </div>
  );
}
