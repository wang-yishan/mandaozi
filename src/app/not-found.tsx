import "@fontsource-variable/geist";
import "./globals.css";

// Root-level not-found (outside [lang]). Self-contained because root layout is a passthrough.
export default function RootNotFound() {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--bg,#FAF8F2)] text-[var(--ink,#111827)]">
        <div className="min-h-[100dvh] flex items-center justify-center px-4">
          <div className="w-full max-w-md text-center">
            <p className="text-sm font-semibold tracking-wide text-[var(--muted,#6b7280)]">
              Error 404
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              Halaman tidak ditemukan
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted,#6b7280)]">
              Maaf, halaman yang kamu cari tidak ada atau sudah dipindahkan.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="/id"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--primary,#111827)] px-5 text-sm font-bold text-white transition hover:opacity-90"
              >
                Kembali ke beranda
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
