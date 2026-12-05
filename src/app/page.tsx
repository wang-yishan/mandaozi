"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Film,
  Flame,
  MessageCircle,
  Smartphone,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import Link from "next/link";
import { CurrentYear } from "@/components/current-year";
import { ThemeBinder } from "@/components/layout/binders";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient } from "@/features/auth/client/auth-client";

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
  const { data: session, isPending } = authClient.useSession();

  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <ThemeBinder />
      <div className="sticky top-0 z-50 w-full border-b border-[var(--line)]/60 bg-[var(--bg)]/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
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
            {isPending ? (
              <div className="size-9 animate-pulse rounded-full bg-[var(--line)]" />
            ) : session?.user ? (
              <Link
                href="/dashboard"
                aria-label="Buka dashboard"
                className="rounded-full transition hover:opacity-90"
              >
                <Avatar className="size-9 border border-[var(--line)]">
                  <AvatarImage
                    src={session.user.image || ""}
                    alt={session.user.name || "Avatar pengguna"}
                  />
                  <AvatarFallback className="bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary)]">
                    {(session.user.name || session.user.email || "U")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>
      <div className="relative w-full overflow-visible min-h-[100dvh]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_13%,rgba(128,117,255,0.15),transparent_32%),radial-gradient(ellipse_at_8%_80%,rgba(183,155,255,0.13),transparent_34%)]" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

          {/* HERO / WHAT */}
          <section className="mt-8 py-8 sm:mt-12 sm:py-12 lg:py-16">
            <div className="grid gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#e5e2ff] bg-white/80 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] dark:border-[var(--line)] dark:bg-[var(--surface)]/80">
                  <Sparkles className="size-3.5" /> Belajar Mandarin Lebih Terarah
                </p>
                <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
                  Kuasai Mandarin,{" "}
                  <span className="text-[var(--primary)]">satu langkah kecil</span>{" "}
                  setiap hari.
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  <span className="font-semibold text-[var(--ink)]">Mandaozi</span>{" "}
                  adalah platform belajar Mandarin yang membantumu memahami materi,
                  berlatih dengan fokus, dan melihat progres secara jelas — bukan
                  sekadar menghafal.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(98,87,232,0.2)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] hover:shadow-[0_12px_24px_rgba(98,87,232,0.25)]"
                  >
                    Mulai Belajar Gratis <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="#fitur"
                    className="inline-flex items-center justify-center gap-2 rounded-[13px] border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[#c9c5ff] hover:text-[var(--primary)] dark:bg-[var(--surface)]"
                  >
                    Kenali Mandaozi <ArrowRight className="size-4 rotate-90" />
                  </Link>
                </div>

                <p className="mt-9 mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Aplikasi mobile segera hadir
                </p>
                <div className="flex flex-wrap gap-3">
                  <StoreButton store="App Store" subtitle="Segera hadir di iOS" />
                  <StoreButton store="Google Play" subtitle="Segera hadir di Android" />
                </div>
                <p className="mt-3 text-xs text-[#9294a8] dark:text-[var(--muted)]">
                  *Sambil menunggu aplikasi mobile, kamu sudah bisa mulai belajar
                  melalui web.
                </p>
              </div>

              <div className="relative flex min-h-[420px] items-center justify-center lg:min-h-[460px]">
                <div className="absolute size-[320px] rounded-full bg-[linear-gradient(145deg,#e9e7ff,#f7eaff)] blur-[1px] sm:size-[390px] dark:opacity-30" />
                <div className="absolute right-0 top-8 z-10 hidden items-center gap-2 rounded-[15px] border border-white bg-white px-3 py-3 text-xs font-bold shadow-[var(--shadow)] sm:flex dark:border-[var(--line)] dark:bg-[var(--surface)]">
                  <span className="grid size-8 place-items-center rounded-[9px] bg-[#fff4e8] text-sm">🔥</span>
                  7 hari konsisten!
                </div>

                <div className="relative z-[1] w-full max-w-[390px] rounded-[27px] border border-white/90 bg-white/90 p-6 shadow-[0_30px_80px_rgba(57,49,143,0.15)] sm:rotate-2 dark:border-[var(--line)] dark:bg-[var(--surface)]/95">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Ringkasan belajar
                    </span>
                    <span className="rounded-[9px] bg-[#fff4e8] px-2.5 py-1.5 text-[10px] font-bold text-[#d98736] dark:bg-orange-500/15 dark:text-orange-400">
                      🔥 7 day streak
                    </span>
                  </div>
                  <p className="mt-5 text-xl font-black tracking-tight text-[var(--ink)]">
                    Daily Progress
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                    Terus bergerak, sedikit demi sedikit.
                  </p>
                  <div className="mt-4 h-[7px] overflow-hidden rounded-full bg-[#eeeef7] dark:bg-[var(--line)]">
                    <div className="h-full w-[68%] rounded-full bg-[linear-gradient(90deg,#8176ff,#b39cff)]" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--muted)]">
                    <span>Progress hari ini</span>
                    <span className="font-semibold text-[var(--ink)]">68%</span>
                  </div>

                  <div className="mt-6 grid gap-3">
                    <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                      <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                        文
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[var(--ink)]">Hanzi Foundation</p>
                        <p className="text-[11px] text-[var(--muted)]">Kenali karakter Mandarin</p>
                      </div>
                      <span className="text-lg font-bold text-[#37a77c]">✓</span>
                    </div>
                    <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                      <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                        拼
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[var(--ink)]">Pinyin &amp; Tones</p>
                        <p className="text-[11px] text-[var(--muted)]">Latih pelafalan dasar</p>
                      </div>
                      <span className="text-lg font-bold text-[#37a77c]">✓</span>
                    </div>
                    <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                      <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                        词
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[var(--ink)]">Vocabulary Practice</p>
                        <p className="text-[11px] text-[var(--muted)]">Perkaya kosakata harian</p>
                      </div>
                      <span className="text-lg text-[#aaa]">○</span>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-8 left-0 z-10 hidden items-center gap-2 rounded-[15px] border border-white bg-white px-3 py-3 text-xs font-bold shadow-[var(--shadow)] sm:flex dark:border-[var(--line)] dark:bg-[var(--surface)]">
                  <span className="grid size-8 place-items-center rounded-[9px] bg-[#fff4e8] text-sm">🏆</span>
                  Progress terus bertambah
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {/* WHY */}
          <section id="fitur" className="border-t border-[var(--line)] py-10 sm:py-14">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Why Mandaozi
                </p>
                <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                  Belajar Mandarin seharusnya punya arah.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Banyak orang berhenti bukan karena tidak mampu, tetapi karena tidak
                  punya arah, ritme, dan umpan balik yang jelas. Mandaozi membantu
                  membuat proses belajar lebih terstruktur.
                </p>
              </div>
              <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                <FeatureCard
                  icon={<Compass className="size-5" />}
                  title="Tahu harus mulai dari mana"
                  description="Ikuti alur belajar yang terstruktur agar kamu tidak perlu menebak-nebak langkah berikutnya."
                />
                <FeatureCard
                  icon={<BookOpen className="size-5" />}
                  title="Materi lebih mudah dipahami"
                  description="Latihan dan pengulangan membantumu memahami materi, bukan hanya mengingat sesaat."
                />
                <FeatureCard
                  icon={<Flame className="size-5" />}
                  title="Bangun kebiasaan konsisten"
                  description="Tujuan kecil harian dan progres yang terlihat membantu menjaga semangat belajarmu."
                />
                <FeatureCard
                  icon={<Target className="size-5" />}
                  title="Setiap latihan punya tujuan"
                  description="Aktivitas belajar dirancang agar waktu yang kamu luangkan terasa lebih bernilai."
                />
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {/* COMMUNITY / DISCUSSION */}
          <section id="komunitas" className="border-t border-[var(--line)] py-10 sm:py-14">
            <div className="grid gap-10 rounded-[28px] border border-[#e9e7ff] bg-[linear-gradient(120deg,#f0efff,#fbf9ff_70%)] p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 dark:border-[var(--line)] dark:bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_14%,var(--surface)),var(--surface)_72%)]">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Learn Together
                </p>
                <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                  Belajar lebih seru saat dilakukan bersama.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Temukan ruang untuk bertanya, bertukar wawasan, membahas donghua
                  favorit, dan berkenalan dengan teman seperjalanan yang punya minat
                  serupa.
                </p>
                <Link
                  href="/signup"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(98,87,232,0.2)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)]"
                >
                  Gabung Komunitas <ArrowRight className="size-4" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-h-[130px] rounded-[18px] border border-white/90 bg-white/80 p-5 dark:border-[var(--line)] dark:bg-[var(--surface)]/80">
                  <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <MessageCircle className="size-[18px]" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[var(--ink)]">Diskusi pembelajaran</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Tanya, jawab, dan bahas materi bersama pembelajar lain.</p>
                </div>
                <div className="min-h-[130px] rounded-[18px] border border-white/90 bg-white/80 p-5 dark:border-[var(--line)] dark:bg-[var(--surface)]/80">
                  <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Film className="size-[18px]" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[var(--ink)]">Bahas donghua</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Ngobrol tentang cerita, karakter, dan kosakata favorit.</p>
                </div>
                <div className="min-h-[130px] rounded-[18px] border border-white/90 bg-white/80 p-5 dark:border-[var(--line)] dark:bg-[var(--surface)]/80">
                  <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Users className="size-[18px]" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[var(--ink)]">Teman satu minat</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Temukan teman yang saling mendukung untuk berkembang.</p>
                </div>
                <div className="min-h-[130px] rounded-[18px] border border-white/90 bg-white/80 p-5 dark:border-[var(--line)] dark:bg-[var(--surface)]/80">
                  <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Sparkles className="size-[18px]" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[var(--ink)]">Tumbuh bersama</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Rayakan pencapaian kecil dalam perjalanan belajarmu.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {/* REASON / DOWNLOAD */}
          <section id="aplikasi" className="border-t border-[var(--line)] py-10 sm:py-14">
            <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Learn Anywhere
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                  Teman belajar yang selalu dekat.
                </h2>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Dengan pengalaman yang dirancang mobile-first, kamu bisa membuka
                  sesi belajar dengan lebih praktis dan menjaga momentum kapan saja.
                </p>

                <div className="mt-6 space-y-3">
                  <ReasonItem text="Akses cepat ke materi dan latihan dari perangkatmu." />
                  <ReasonItem text="Pengalaman belajar yang fokus untuk rutinitas harian." />
                  <ReasonItem text="Antarmuka nyaman digunakan di layar kecil maupun desktop." />
                  <ReasonItem text="Satu tempat untuk belajar, berlatih, dan memantau progres." />
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <StoreButton store="App Store" subtitle="Segera hadir" />
                  <StoreButton
                    store="Google Play"
                    subtitle="Segera hadir"
                  />
                </div>
              </div>

              <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)]/70 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Smartphone className="size-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--ink)]">
                      Mandaozi App Experience
                    </p>
                    <p className="text-sm text-[var(--muted)]">
                      Belajar, latihan, dan berkembang
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  <PreviewRow
                    icon={<BookOpen className="size-4" />}
                    title="Materi dalam satu tempat"
                    text="Lanjutkan pelajaran tanpa kehilangan arah."
                  />
                  <PreviewRow
                    icon={<Sparkles className="size-4" />}
                    title="Latihan setiap hari"
                    text="Bangun kemampuan melalui langkah kecil."
                  />
                  <PreviewRow
                    icon={<Target className="size-4" />}
                    title="Pantau perkembanganmu"
                    text="Lihat perjalanan belajar dari waktu ke waktu."
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {/* FINAL CTA */}
          <section className="border-t border-[var(--line)] py-10 sm:py-14">
            <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(115deg,#554bd7,#7569ef_70%,#8b7cff)] p-8 text-white sm:p-12">
              <div className="pointer-events-none absolute -top-[190px] right-[5%] size-[330px] rounded-full border border-white/20 shadow-[0_0_0_35px_rgba(255,255,255,0.04),0_0_0_75px_rgba(255,255,255,0.035)]" />
              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d8d4ff]">
                    Mulai Hari Ini
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                    Siap menjadikan Mandarin bagian dari keseharianmu?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                    Mulai dari web sekarang, lalu lanjutkan perjalanan belajarmu
                    melalui aplikasi saat tersedia. Satu langkah kecil hari ini bisa
                    jadi awal dari kemampuan baru.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[var(--primary)] transition hover:-translate-y-px"
                  >
                    Daftar Gratis <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-transparent px-5 py-3 text-sm font-bold text-white transition hover:border-white"
                  >
                    Saya sudah punya akun
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <footer className="mt-2 flex flex-col gap-2 border-t border-[var(--line)] py-6 text-center text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:text-left sm:text-sm">
            <p>
              © <CurrentYear /> Mandaozi. All rights reserved.
            </p>
            <p>Belajar Mandarin, selangkah demi selangkah.</p>
          </footer>
        </div>
      </div>

      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <div
          className="relative max-w-[240px] rounded-2xl rounded-br-md bg-white px-4 py-3 text-sm text-[#111b21] shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:bg-[var(--surface)] dark:text-[var(--ink)]"
          style={{ animation: "wa-bubble-cycle 12s ease-in-out infinite" }}
        >
          <p className="text-[11px] font-semibold text-[#25D366]">Mandaozi</p>
          <p className="mt-1 text-sm leading-relaxed">
            Halo! 👋 Ada yang bisa kami bantu seputar belajar Mandarin?
          </p>
          <p className="mt-1 text-right text-[10px] text-[#667781] dark:text-[var(--muted)]">
            sekarang
          </p>
          <span className="absolute -bottom-2 right-4 border-[8px] border-transparent border-t-white border-r-white dark:border-t-[var(--surface)] dark:border-r-[var(--surface)]" />
        </div>

        <a
          href="https://wa.me/6281234567890"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Hubungi Kami di WhatsApp"
          className="group inline-flex h-14 w-14 items-center overflow-hidden rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_rgba(37,211,102,0.35)] transition-[width,background-color] duration-300 ease-out hover:w-[176px] hover:bg-[#20bd5a]"
          style={{ animation: "wa-shake 0.9s ease-in-out 1s 5" }}
        >
          <span className="inline-flex size-14 shrink-0 items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-7 fill-current"
            >
              <path d="M20.52 3.48A11.94 11.94 0 0 0 12.02 0C5.39 0 .02 5.37.02 12c0 2.12.55 4.19 1.6 6.02L0 24l6.15-1.61A11.95 11.95 0 0 0 12.02 24C18.64 24 24 18.63 24 12c0-3.2-1.25-6.21-3.48-8.52ZM12.02 21.8c-1.86 0-3.68-.5-5.27-1.44l-.38-.23-3.65.96.98-3.56-.25-.37A9.77 9.77 0 0 1 2.22 12c0-5.4 4.4-9.8 9.8-9.8 2.62 0 5.08 1.02 6.93 2.87A9.74 9.74 0 0 1 21.82 12c0 5.4-4.4 9.8-9.8 9.8Zm5.37-7.34c-.29-.15-1.72-.85-1.99-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.34-1.44-.86-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.91-2.18-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.72-.7 1.96-1.38.24-.68.24-1.26.17-1.38-.07-.12-.27-.2-.56-.34Z" />
            </svg>
          </span>
          <span className="whitespace-nowrap pr-5 text-sm font-semibold opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            Hubungi Kami
          </span>
        </a>
      </div>
      <style>{`
        @keyframes wa-shake {
          0%, 100% { transform: rotate(0deg) scale(1); }
          10% { transform: rotate(-10deg) scale(1.03); }
          20% { transform: rotate(10deg) scale(1.03); }
          30% { transform: rotate(-8deg) scale(1.02); }
          40% { transform: rotate(8deg) scale(1.02); }
          50% { transform: rotate(-4deg) scale(1.01); }
          60% { transform: rotate(4deg) scale(1.01); }
          70%, 100% { transform: rotate(0deg) scale(1); }
        }
        @keyframes wa-bubble-cycle {
          0%, 8% { opacity: 0; transform: translateY(10px) scale(0.96); pointer-events: none; }
          12%, 55% { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
          62%, 100% { opacity: 0; transform: translateY(10px) scale(0.96); pointer-events: none; }
        }
      `}</style>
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
      className="inline-flex min-w-[220px] cursor-not-allowed items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-left opacity-95"
    >
      <div className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-sm)]">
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
    <div className="py-1">
      <div className="inline-flex size-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
        {icon}
      </div>
      <h2 className="mt-4 text-base font-bold text-[var(--ink)]">{title}</h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-[var(--muted)]">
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
    <div className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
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

