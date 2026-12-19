import { BookOpen, GraduationCap } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/features/auth/server/config";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "@/i18n/server";
import { listMasteryCards } from "@/features/mastery/server";

type Props = {
  searchParams?: Promise<{ roadmapId?: string }>;
};

function MasterySkeleton() {
  return (
    <section className="max-w-[980px] mx-auto space-y-4" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
    </section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/mastery";
  return {
    title: t("mastery"),
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default function MasteryPage(props: Props) {
  return (
    <Suspense fallback={<MasterySkeleton />}>
      <MasteryPageContent {...props} />
    </Suspense>
  );
}

async function MasteryPageContent({ searchParams }: Props) {
  await connection();
  const sp = (await searchParams) ?? {};
  const t = await getTranslations("dashboard");
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);
  const userId = session?.user?.id ?? null;
  const cards = await listMasteryCards({
    userId,
    roadmapId: sp.roadmapId ?? null,
  });

  return (
    <section className="max-w-[980px] mx-auto space-y-4">
      <div>
        <p className="text-sm text-[var(--muted)]">{t("progress")}</p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("mastery")}
        </h1>
        <p className="text-[var(--muted)]">
          Kartu pembelajaran individual. Buka kartu untuk belajar, lalu
          progression roadmap akan terbuka otomatis saat requirement terpenuhi.
        </p>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2">
            <GraduationCap size={20} className="text-[var(--primary)]" />
            <h2 className="text-lg font-black">{t("noCardsTitle")}</h2>
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Kartu mastery akan muncul setelah roadmap memiliki learning item.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((card) => {
            const href =
              card.roadmapOccurrences[0]?.masteryHref ??
              `/dashboard/mastery/${encodeURIComponent(card.learningItemId)}`;
            const status = card.progress?.status ?? "not_started";
            return (
              <Link
                key={card.learningItemId}
                href={href}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 hover:border-[var(--primary)] transition block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                      {card.kind}
                    </div>
                    <h2 className="mt-1 font-black text-[var(--ink)] truncate">
                      {card.title}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--muted)] line-clamp-2">
                      {card.description || t("individualLearningCard")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--muted)] capitalize">
                    {status.replace("_", " ")}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
                  <BookOpen size={14} />
                  <span>
                    {card.roadmapOccurrences.length} {t("roadmapOccurrences")}
                  </span>
                  {card.estimatedMin ? (
                    <span>· {card.estimatedMin} min</span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
