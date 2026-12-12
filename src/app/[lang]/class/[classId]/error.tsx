"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="app-theme min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="rounded-[24px] border border-red-500/30 bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-black text-[var(--ink)]">
              Preview kelas tidak dapat dimuat
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Terjadi kesalahan saat memuat preview kelas.
            </p>
            <p className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)] break-words">
              {error.message || "Unknown error"}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white"
            >
              <RefreshCw size={16} /> Coba lagi
            </button>
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}
