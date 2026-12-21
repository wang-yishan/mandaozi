import type { Metadata } from "next";
import { CheckCircle2, GraduationCap, Sparkles } from "lucide-react";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { getTranslations } from "@/i18n/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "pricing" });
  const title = t("meta.title");
  const description = t("meta.description");
  const base = "/pricing";
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    alternates: {
      languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` },
    },
  };
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "pricing" });

  const freeFeatures = t.raw("free.features") as string[];
  const classFeatures = t.raw("class.features") as string[];

  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <LandingNavbar />

      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              {t("subtitle")}
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-2">
            {/* Free app card */}
            <div className="relative flex flex-col rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                    {t("free.badge")}
                  </span>
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-[var(--ink)]">
                    {t("free.name")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {t("free.description")}
                  </p>
                </div>
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Sparkles className="size-6" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-8 border-t border-[var(--line)] pt-6">
                <p className="text-4xl font-black tracking-tight text-[var(--ink)]">
                  {t("free.price")}
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--muted)]">
                  {t("free.priceNote")}
                </p>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-relaxed text-[var(--muted)]">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className="mt-8 inline-flex w-full items-center justify-center rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)]"
              >
                {t("free.cta")}
              </Link>
            </div>

            {/* Online class card */}
            <div className="relative flex flex-col rounded-[28px] border border-[var(--primary)]/25 bg-[var(--surface)] p-6 shadow-[var(--shadow)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center rounded-full border border-[var(--primary)]/20 bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                    {t("class.badge")}
                  </span>
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-[var(--ink)]">
                    {t("class.name")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {t("class.description")}
                  </p>
                </div>
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] text-[var(--primary)]">
                  <GraduationCap className="size-6" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-8 border-t border-[var(--line)] pt-6">
                <p className="text-4xl font-black tracking-tight text-[var(--ink)]">
                  {t("class.price")}
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--muted)]">
                  {t("class.priceNote")}
                </p>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {classFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-relaxed text-[var(--muted)]">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/kelas-mandarin"
                className="mt-8 inline-flex w-full items-center justify-center rounded-[13px] border border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:-translate-y-px hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
              >
                {t("class.cta")}
              </Link>
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-[var(--muted)]">
            {t("note")}
          </p>
        </div>
      </section>
    </main>
  );
}
