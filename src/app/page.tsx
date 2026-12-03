import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { CurrentYear } from "@/components/current-year";
import { ThemeBinder } from "@/components/layout/binders";

/**
 * Landing page placeholder (/).
 *
 * IMPORTANT: Selalu gunakan CSS/token style yang sama dengan sistem desain app:
 * - Gunakan class tema `app-theme` + CSS variables dari `src/app/globals.css`
 *   (contoh: --bg, --surface, --ink, --muted, --line, --primary, --primary-soft).
 * - Hindari hardcoded warna yang tidak perlu; pakai token yang sudah ada agar
 *   konsisten dengan halaman lain dan mendukung dark mode.
 * - Pola UI yang umum: rounded-[28px]/rounded-[24px], border-[var(--line)],
 *   bg-[var(--surface)], text-[var(--ink)]/text-[var(--muted)].
 */
export default function LandingPage() {
  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <ThemeBinder />
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 px-4 py-3 shadow-[var(--shadow-sm)] backdrop-blur">
          <Link
            href="/"
            className="flex items-center gap-2 font-black tracking-tight"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Sparkles className="size-5" />
            </span>
            <span className="text-lg">Mandaozi</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
            >
              Masuk
            </Link>
            <Link
              href="/signup"
              className="hidden rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)] sm:inline-flex"
            >
              Daftar
            </Link>
          </div>
        </header>

        {/* HERO / WHAT */}
        <section className="relative mt-6 overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.16),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(124,58,237,0.12),transparent_38%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                <Sparkles className="size-3.5" /> Belajar Mandarin Lebih Terarah
              </p>
              <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
                Kuasai Mandarin, satu langkah kecil setiap hari.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                <span className="font-semibold text-[var(--ink)]">What:</span>{" "}
                Mandaozi adalah platform belajar Mandarin yang membantu kamu
                memahami materi, berlatih dengan fokus, dan melihat progres
                secara jelas — bukan sekadar hafalan.
              </p>

              <div className="mt-8 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                  Download aplikasi (placeholder)
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <StoreButton
                    store="App Store"
                    subtitle="Segera hadir di iOS"
                  />
                  <StoreButton
                    store="Google Play"
                    subtitle="Segera hadir di Android"
                  />
                </div>
                <p className="text-xs text-[var(--muted)]">
                  *Tombol download masih placeholder. Sementara itu, kamu bisa
                  mulai lewat web.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)]"
                >
                  Coba Lewat Web <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                >
                  Saya sudah punya akun
                </Link>
              </div>
            </div>

            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--bg)]/80 p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                <Compass className="size-3.5" /> Kenapa orang pilih Mandaozi
              </div>
              <div className="mt-5 space-y-4">
                <MiniPoint
                  title="Arah belajar jelas"
                  text="Tahu harus mulai dari mana dan lanjut ke mana."
                />
                <MiniPoint
                  title="Latihan yang relevan"
                  text="Belajar jadi aktif, bukan cuma baca materi."
                />
                <MiniPoint
                  title="Progres terasa nyata"
                  text="Lihat perkembanganmu dan tetap termotivasi."
                />
              </div>
              <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-4">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Cocok untuk pembelajar yang ingin konsisten.
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Dari pemula sampai yang ingin memperkuat dasar Mandarin.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* WHY */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 lg:col-span-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              Why
            </p>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
              Kenapa belajar Mandarin sering terasa berat?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Banyak orang berhenti bukan karena tidak mampu, tapi karena tidak
              punya arah, ritme, dan umpan balik yang jelas.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            <FeatureCard
              icon={<Compass className="size-5" />}
              title="Bingung mulai dari mana"
              description="Mandaozi memberi alur belajar yang terstruktur agar kamu tidak menebak-nebak langkah berikutnya."
            />
            <FeatureCard
              icon={<BookOpen className="size-5" />}
              title="Materi mudah terlupa"
              description="Latihan dan pengulangan membantu kamu memahami, bukan hanya mengenali kata sesaat."
            />
            <FeatureCard
              icon={<Flame className="size-5" />}
              title="Sulit konsisten"
              description="Progress yang terlihat dan tujuan kecil harian membuat kebiasaan belajar lebih mudah dijaga."
            />
            <FeatureCard
              icon={<Target className="size-5" />}
              title="Belajar terasa tidak terarah"
              description="Setiap aktivitas punya tujuan, sehingga waktu belajarmu terasa lebih bernilai."
            />
          </div>
        </section>

        {/* REASON / DOWNLOAD */}
        <section className="mt-6 rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                Reason
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                Kenapa download aplikasi Mandaozi?
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                Karena kebiasaan belajar terbentuk dari akses yang mudah. Dengan
                aplikasi, kamu bisa masuk ke sesi belajar lebih cepat, tetap
                fokus, dan menjaga momentum kapan saja.
              </p>

              <div className="mt-6 space-y-3">
                <ReasonItem text="Akses cepat ke materi dan latihan dari perangkatmu." />
                <ReasonItem text="Pengalaman belajar yang lebih fokus untuk rutinitas harian." />
                <ReasonItem text="Dirancang mobile-first, nyaman dipakai di layar kecil." />
                <ReasonItem text="Satu platform untuk belajar, latihan, dan pantau progres." />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <StoreButton store="App Store" subtitle="Placeholder iOS" />
                <StoreButton
                  store="Google Play"
                  subtitle="Placeholder Android"
                />
              </div>
            </div>

            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Smartphone className="size-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--ink)]">
                    App Experience
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    Placeholder preview manfaat aplikasi
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                <PreviewRow
                  icon={<Download className="size-4" />}
                  title="Siap diinstal"
                  text="Versi App Store & Google Play akan tersedia segera."
                />
                <PreviewRow
                  icon={<Sparkles className="size-4" />}
                  title="Belajar kapan saja"
                  text="Buka app, pilih sesi, lanjutkan progresmu."
                />
                <PreviewRow
                  icon={<CheckCircle2 className="size-4" />}
                  title="Tetap konsisten"
                  text="Bangun ritme belajar dengan langkah kecil yang jelas."
                />
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mt-6 overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
          <div className="relative">
            <div className="absolute -right-16 -top-16 size-40 rounded-full bg-[var(--primary-soft)] blur-2xl" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Mulai Hari Ini
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                  Siap bikin Mandarin jadi kebiasaan?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Mulai dari web sekarang, lalu download aplikasinya saat sudah
                  tersedia. Belajar yang terarah lebih mudah dipertahankan.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)]"
                >
                  Daftar Gratis <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                >
                  Masuk
                </Link>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-6 flex flex-col gap-2 border-t border-[var(--line)] px-1 py-6 text-center text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:text-left sm:text-sm">
          <p>
            © <CurrentYear /> Mandaozi. All rights reserved.
          </p>
          <p>Landing page persuasif placeholder — download app segera hadir.</p>
        </footer>
      </div>
    </main>
  );
}

function StoreButton({
  store,
  subtitle,
}: {
  store: "App Store" | "Google Play";
  subtitle: string;
}) {
  return (
    <div
      aria-disabled="true"
      className="inline-flex min-w-[220px] cursor-not-allowed items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-left opacity-95"
    >
      <div className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)]">
        <Download className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-[var(--ink)]">{store}</p>
          <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--primary)]">
            Soon
          </span>
        </div>
        <p className="text-xs text-[var(--muted)]">{subtitle}</p>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="inline-flex size-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
        {icon}
      </div>
      <h2 className="mt-4 text-base font-bold text-[var(--ink)]">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>
    </div>
  );
}

function ReasonItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
        <CheckCircle2 className="size-4" />
      </span>
      <p className="text-sm leading-relaxed text-[var(--muted)]">{text}</p>
    </div>
  );
}

function MiniPoint({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
        <CheckCircle2 className="size-4" />
      </span>
      <div>
        <p className="text-sm font-bold text-[var(--ink)]">{title}</p>
        <p className="text-sm text-[var(--muted)]">{text}</p>
      </div>
    </div>
  );
}

function PreviewRow({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-[var(--ink)]">{title}</p>
        <p className="text-sm text-[var(--muted)]">{text}</p>
      </div>
    </div>
  );
}
