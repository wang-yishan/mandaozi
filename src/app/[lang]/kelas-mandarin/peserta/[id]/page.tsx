import { connection } from "next/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getIntensiveRegistrationById } from "@/db/repositories/intensive.repo";
import { makeRegistrationCode } from "@/features/intensive/lib/registration-code";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { getLocale, getTranslations } from "@/i18n/server";

function formatDate(value: Date, locale: AppLocale) {
  if (Number.isNaN(value.getTime())) return "-";
  return formatDateTime(value, locale, {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export default function PesertaKelasIntensivePage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("classes");
  const { id } = await params;
  const registration = await getIntensiveRegistrationById(id);

  if (!registration) {
    return (
      <div
        className="app-theme min-h-screen"
        style={{ background: "var(--bg)", color: "var(--ink)" }}
      >
        <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
              {t("onlineClass")}
            </p>
            <h1 className="mt-2 text-2xl font-black text-[var(--ink)]">
              {t("registrationNotFound")}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("registrationNotFoundDesc")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const code = makeRegistrationCode(registration.id, registration.batchNumber);

  return (
    <div
      className="app-theme min-h-screen"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="card overflow-hidden p-0">
          <div
            className="px-6 py-6 sm:px-8"
            style={{
              background:
                "linear-gradient(135deg, var(--primary) 0%, var(--primary-strong) 100%)",
              color: "var(--primary-foreground, #fff)",
            }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-80">
              Mandaozi · {t("onlineClass")}
            </p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              {t("registrationDetail")}
            </h1>
            <p className="mt-2 text-sm opacity-90">{t("registrationInfo")}</p>
          </div>

          <div className="space-y-4 p-6 sm:p-8">
            <InfoRow label={t("nameLabel")} value={registration.fullName} />
            <InfoRow
              label={t("interestedClassLabel")}
              value={registration.interestedClass}
            />
            <InfoRow
              label={t("batchLabel")}
              value={`Batch ${registration.batchNumber}`}
            />
            <InfoRow
              label={t("registeredAt")}
              value={formatDate(registration.createdAt, locale)}
            />
            <InfoRow label={t("registrationCode")} value={code} mono />

            <p className="pt-2 text-sm text-[var(--muted)]">
              {t("saveRegistrationCode")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--input)] p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </p>
      <p
        className={`mt-1 text-base font-bold text-[var(--ink)] break-words ${mono ? "font-mono text-sm tracking-wide" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
