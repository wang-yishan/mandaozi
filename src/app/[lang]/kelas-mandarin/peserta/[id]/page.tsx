import { connection } from "next/server";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getIntensiveRegistrationById } from "@/db/repositories/intensive.repo";
import { makeRegistrationCode } from "@/features/intensive/lib/registration-code";

function formatDate(value: Date, locale: AppLocale) {
  if (Number.isNaN(value.getTime())) return "-";
  return formatDateTime(value, locale, { dateStyle: "long", timeStyle: "short" });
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

async function PageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const locale = (await getLocale()) as AppLocale;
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
              Kelas Mandarin
            </p>
            <h1 className="mt-2 text-2xl font-black text-[var(--ink)]">
              Pendaftaran tidak ditemukan
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Link pendaftaran tidak valid atau data tidak tersedia.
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
              background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
              color: "#fff",
            }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "rgba(255,255,255,0.82)" }}>
              Mandaozi · Kelas Mandarin
            </p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Detail Pendaftaran
            </h1>
            <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.86)" }}>
              Informasi pendaftaran kelas intensive kamu.
            </p>
          </div>

          <div className="space-y-4 p-6 sm:p-8">
            <InfoRow label="Nama" value={registration.fullName} />
            <InfoRow label="Kelas Diminati" value={registration.interestedClass} />
            <InfoRow label="Batch" value={`Batch ${registration.batchNumber}`} />
            <InfoRow label="Tanggal Daftar" value={formatDate(registration.createdAt, locale)} />
            <InfoRow label="Kode Pendaftaran" value={code} mono />

            <p className="pt-2 text-sm text-[var(--muted)]">
              Simpan kode pendaftaran ini. Jika ada pertanyaan, hubungi admin
              melalui WhatsApp.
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
