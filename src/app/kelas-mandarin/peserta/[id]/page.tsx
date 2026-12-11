import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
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
  const { id } = await params;

  return (
    <div
      className="app-theme min-h-screen"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-black text-[var(--ink)]">
            Detail Peserta Kelas Intensive
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Informasi detail akan dikirim melalui WhatsApp (belum terhubung ke sistem).
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--input)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                ID Peserta (dari link)
              </p>
              <p className="mt-1 text-base font-bold text-[var(--ink)] break-all">
                {id}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--input)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Masuk Batch
              </p>
              <p className="mt-1 text-base font-bold text-[var(--ink)]">
                —
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Akan diisi dari informasi yang dikirim via WhatsApp.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--input)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Ikut di Tanggal
              </p>
              <p className="mt-1 text-base font-bold text-[var(--ink)]">
                —
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Akan diisi dari informasi yang dikirim via WhatsApp.
              </p>
            </div>
          </div>

          <p className="mt-6 text-sm text-[var(--muted)]">
            Jika ada pertanyaan, hubungi admin melalui WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
