import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--bg,#FAF8F2)] px-4">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold tracking-wide text-[var(--muted,#6b7280)]">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-black text-[var(--ink,#111827)] sm:text-4xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted,#6b7280)]">
          Maaf, halaman yang kamu cari tidak ada atau sudah dipindahkan.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--primary,#111827)] px-5 text-sm font-bold text-white transition hover:opacity-90"
          >
            Kembali ke beranda
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--line,#e5e7eb)] bg-white px-5 text-sm font-bold text-[var(--ink,#111827)] transition hover:bg-gray-50"
          >
            Ke halaman login
          </Link>
        </div>
      </div>
    </div>
  );
}
