"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  Film,
  Flame,
  Headphones,
  Mail,
  MessageCircle,
  PencilLine,
  Smartphone,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { LandingFooter } from "@/components/layout/landing-footer";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  // Always render motion.div so the server-rendered HTML matches what the
  // client hydrates to. Branching on reduceMotion to return a plain <div>
  // causes a hydration mismatch because the client's OS preference may differ
  // from the server's default (no window during SSR). reduceMotion is still
  // respected via transition duration, which does not affect the DOM output.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        ease: "easeOut",
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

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
  const t = useTranslation("landing");

  return (
    <main className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <LandingNavbar />
      <div className="overflow-x-clip">
        <div className="relative w-full min-h-[100dvh]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_13%,rgba(128,117,255,0.15),transparent_32%),radial-gradient(ellipse_at_8%_80%,rgba(183,155,255,0.13),transparent_34%)]" />
          <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* HERO / WHAT */}
            <section className="mt-8 py-8 sm:mt-12 sm:py-12 lg:py-16">
              <div className="grid gap-10 sm:gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                <div className="min-w-0">
                  <Reveal>
                    <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/80 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)]">
                      <Sparkles className="size-3.5" /> {t("hero.badge")}
                    </p>
                  </Reveal>
                  <Reveal delay={0.05}>
                    <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
                      {t("hero.title")}{" "}
                      <span className="text-[var(--primary)]">
                        {t("hero.titleHighlight")}
                      </span>{" "}
                      {t("hero.titleEnd")}
                    </h1>
                  </Reveal>
                  <Reveal delay={0.1}>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      <span className="font-semibold text-[var(--ink)]">
                        Mandaozi
                      </span>{" "}
                      {t("hero.subtitle")}
                    </p>
                  </Reveal>

                  <Reveal delay={0.15}>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <Link
                        href="/signup"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] sm:w-auto"
                      >
                        {t("hero.ctaPrimary")} <ArrowRight className="size-4" />
                      </Link>
                      <Link
                        href="#fitur"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[13px] border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)] sm:w-auto"
                      >
                        {t("hero.ctaSecondary")}{" "}
                        <ArrowRight className="size-4 rotate-90" />
                      </Link>
                    </div>
                  </Reveal>

                  <Reveal delay={0.2}>
                    <p className="mt-9 mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                      {t("hero.mobileSoon")}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <StoreButton
                        store="App Store"
                        subtitle={t("hero.appStoreSoon")}
                        soonLabel={t("store.soon")}
                      />
                      <StoreButton
                        store="Google Play"
                        subtitle={t("hero.playStoreSoon")}
                        soonLabel={t("store.soon")}
                      />
                    </div>
                    <p className="mt-3 text-xs text-[var(--muted)]">
                      {t("hero.webNote")}
                    </p>
                  </Reveal>
                </div>

                <div className="relative flex min-h-[300px] min-w-0 items-center justify-center overflow-hidden sm:min-h-[420px] sm:overflow-visible lg:min-h-[460px]">
                  <div className="absolute size-[min(78vw,320px)] rounded-full bg-[linear-gradient(145deg,var(--primary-soft),var(--accent-soft))] opacity-80 blur-[1px] sm:size-[390px]" />
                  <div className="absolute right-0 top-8 z-10 hidden items-center gap-2 rounded-[15px] border border-[var(--line)] bg-[var(--surface)] px-3 py-3 text-xs font-bold shadow-[var(--shadow)] sm:flex">
                    <span className="grid size-8 place-items-center rounded-[9px] bg-[var(--warning-bg)] text-sm">
                      🔥
                    </span>
                    {t("preview.streak")}
                  </div>

                  <Reveal
                    className="relative z-[1] w-full max-w-[390px]"
                    delay={0.1}
                  >
                    <div className="rounded-[27px] border border-[var(--line)] bg-[var(--surface)]/95 p-5 shadow-[var(--shadow-card)] sm:rotate-2 sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                          {t("preview.summary")}
                        </span>
                        <span className="rounded-[9px] bg-[var(--warning-bg)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--warning)]">
                          {t("preview.streakBadge")}
                        </span>
                      </div>
                      <p className="mt-5 text-xl font-black tracking-tight text-[var(--ink)]">
                        {t("preview.dailyProgress")}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--muted)]">
                        {t("preview.dailyProgressHint")}
                      </p>
                      <div className="mt-4 h-[7px] overflow-hidden rounded-full bg-[var(--chart-track)]">
                        <div className="h-full w-[68%] rounded-full bg-[linear-gradient(90deg,var(--primary),var(--accent))]" />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--muted)]">
                        <span>{t("preview.todayProgress")}</span>
                        <span className="font-semibold text-[var(--ink)]">
                          68%
                        </span>
                      </div>

                      <div className="mt-6 grid gap-3">
                        <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                          <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                            文
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[var(--ink)]">
                              {t("preview.hanzi")}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {t("preview.hanziDesc")}
                            </p>
                          </div>
                          <span className="text-lg font-bold text-[var(--success)]">
                            ✓
                          </span>
                        </div>
                        <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                          <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                            拼
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[var(--ink)]">
                              {t("preview.pinyin")}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {t("preview.pinyinDesc")}
                            </p>
                          </div>
                          <span className="text-lg font-bold text-[var(--success)]">
                            ✓
                          </span>
                        </div>
                        <div className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-transparent p-3">
                          <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] bg-[var(--primary-soft)] text-base font-bold text-[var(--primary)]">
                            词
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[var(--ink)]">
                              {t("preview.vocab")}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {t("preview.vocabDesc")}
                            </p>
                          </div>
                          <span className="text-lg text-[var(--muted)]">○</span>
                        </div>
                      </div>
                    </div>
                  </Reveal>

                  <div className="absolute bottom-8 left-0 z-10 hidden items-center gap-2 rounded-[15px] border border-[var(--line)] bg-[var(--surface)] px-3 py-3 text-xs font-bold shadow-[var(--shadow)] sm:flex">
                    <span className="grid size-8 place-items-center rounded-[9px] bg-[var(--warning-bg)] text-sm">
                      🏆
                    </span>
                    {t("preview.moreProgress")}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* WHY */}
            <section
              id="fitur"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
                  <div className="max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                      {t("why.eyebrow")}
                    </p>
                    <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                      {t("why.title")}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {t("why.subtitle")}
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8">
                    <FeatureCard
                      icon={<Compass className="size-5" />}
                      title={t("why.f1Title")}
                      description={t("why.f1Desc")}
                    />
                    <FeatureCard
                      icon={<BookOpen className="size-5" />}
                      title={t("why.f2Title")}
                      description={t("why.f2Desc")}
                    />
                    <FeatureCard
                      icon={<Flame className="size-5" />}
                      title={t("why.f3Title")}
                      description={t("why.f3Desc")}
                    />
                    <FeatureCard
                      icon={<Target className="size-5" />}
                      title={t("why.f4Title")}
                      description={t("why.f4Desc")}
                    />
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* PLAYGROUND */}
            <section
              id="playground"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                        {t("playground.eyebrow")}
                      </p>
                      <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                        {t("playground.title")}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                        {t("playground.subtitle")}
                      </p>
                    </div>
                    <Link
                      href="/playground"
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] sm:w-auto sm:self-start"
                    >
                      {t("playground.cta")} <ArrowRight className="size-4" />
                    </Link>
                  </div>

                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    <Link
                      href="/playground/writing"
                      className="rounded-[18px] border border-[var(--line)] bg-[var(--bg)] p-5 transition hover:border-[var(--primary)]/40 hover:bg-[var(--surface)]"
                    >
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <PencilLine className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("playground.writing.title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("playground.writing.desc")}
                      </p>
                    </Link>
                    <Link
                      href="/playground/reading"
                      className="rounded-[18px] border border-[var(--line)] bg-[var(--bg)] p-5 transition hover:border-[var(--primary)]/40 hover:bg-[var(--surface)]"
                    >
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <BookOpen className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("playground.reading.title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("playground.reading.desc")}
                      </p>
                    </Link>
                    <Link
                      href="/playground/listening"
                      className="rounded-[18px] border border-[var(--line)] bg-[var(--bg)] p-5 transition hover:border-[var(--primary)]/40 hover:bg-[var(--surface)]"
                    >
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Headphones className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("playground.listening.title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("playground.listening.desc")}
                      </p>
                    </Link>
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* INTENSIVE COURSE */}
            <section
              id="kursus"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="grid gap-10 rounded-[28px] border border-[var(--line)] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_10%,var(--surface)),var(--surface)_72%)] p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
                  <div className="max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                      {t("course.eyebrow")}
                    </p>
                    <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                      {t("course.title")}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {t("course.subtitle")}
                    </p>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <Link
                        href="/courses"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] sm:w-auto"
                      >
                        {t("course.ctaPrimary")}{" "}
                        <ArrowRight className="size-4" />
                      </Link>
                      <Link
                        href="/kelas-mandarin"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[13px] border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)] sm:w-auto"
                      >
                        {t("course.ctaSecondary")}
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                  <div className="grid gap-3">
                    <CourseBenefit
                      icon={<BookOpen className="size-5" />}
                      title={t("course.b1Title")}
                      description={t("course.b1Desc")}
                    />
                    <CourseBenefit
                      icon={<Users className="size-5" />}
                      title={t("course.b2Title")}
                      description={t("course.b2Desc")}
                    />
                    <CourseBenefit
                      icon={<Target className="size-5" />}
                      title={t("course.b3Title")}
                      description={t("course.b3Desc")}
                    />
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* COMMUNITY / DISCUSSION */}
            <section
              id="komunitas"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="grid gap-10 rounded-[28px] border border-[var(--line)] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_10%,var(--surface)),var(--surface)_72%)] p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
                  <div className="max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                      {t("community.eyebrow")}
                    </p>
                    <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                      {t("community.title")}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {t("community.subtitle")}
                    </p>
                    <Link
                      href="/community-preview"
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] sm:w-auto"
                    >
                      {t("community.previewCta")}{" "}
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="min-h-[130px] rounded-[18px] border border-[var(--line)] bg-[var(--surface)]/80 p-5">
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <MessageCircle className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("community.c1Title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("community.c1Desc")}
                      </p>
                    </div>
                    <div className="min-h-[130px] rounded-[18px] border border-[var(--line)] bg-[var(--surface)]/80 p-5">
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Film className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("community.c2Title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("community.c2Desc")}
                      </p>
                    </div>
                    <div className="min-h-[130px] rounded-[18px] border border-[var(--line)] bg-[var(--surface)]/80 p-5">
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Users className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("community.c3Title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("community.c3Desc")}
                      </p>
                    </div>
                    <div className="min-h-[130px] rounded-[18px] border border-[var(--line)] bg-[var(--surface)]/80 p-5">
                      <div className="inline-flex size-[37px] items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Sparkles className="size-[18px]" />
                      </div>
                      <p className="mt-3 text-sm font-bold text-[var(--ink)]">
                        {t("community.c4Title")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                        {t("community.c4Desc")}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* REASON / DOWNLOAD */}
            <section
              id="aplikasi"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                      {t("app.eyebrow")}
                    </p>
                    <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                      {t("app.title")}
                    </h2>
                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {t("app.subtitle")}
                    </p>

                    <div className="mt-6 space-y-3">
                      <ReasonItem text={t("app.r1")} />
                      <ReasonItem text={t("app.r2")} />
                      <ReasonItem text={t("app.r3")} />
                      <ReasonItem text={t("app.r4")} />
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <StoreButton
                        store="App Store"
                        subtitle={t("app.comingSoon")}
                        soonLabel={t("store.soon")}
                      />
                      <StoreButton
                        store="Google Play"
                        subtitle={t("app.comingSoon")}
                        soonLabel={t("store.soon")}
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
                          {t("app.experienceTitle")}
                        </p>
                        <p className="text-sm text-[var(--muted)]">
                          {t("app.experienceSubtitle")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3">
                      <PreviewRow
                        icon={<BookOpen className="size-4" />}
                        title={t("app.p1Title")}
                        text={t("app.p1Desc")}
                      />
                      <PreviewRow
                        icon={<Sparkles className="size-4" />}
                        title={t("app.p2Title")}
                        text={t("app.p2Desc")}
                      />
                      <PreviewRow
                        icon={<Target className="size-4" />}
                        title={t("app.p3Title")}
                        text={t("app.p3Desc")}
                      />
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* FAQ */}
            <section
              id="faq"
              className="border-t border-[var(--line)] py-10 sm:py-14"
            >
              <Reveal>
                <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
                  <div className="max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                      {t("faq.eyebrow")}
                    </p>
                    <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                      {t("faq.title")}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {t("faq.subtitle")}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {(["q1", "q2", "q3", "q4", "q5"] as const).map((key) => (
                      <details
                        key={key}
                        className="group rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-5 py-4"
                      >
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-bold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
                          <span>{t(`faq.${key}`)}</span>
                          <ChevronDown className="mt-0.5 size-4 shrink-0 text-[var(--muted)] transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <p className="mt-3 pr-6 text-sm leading-relaxed text-[var(--muted)]">
                          {t(`faq.a${key.slice(1)}`)}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              </Reveal>
            </section>

            {/* FINAL CTA */}
            <section className="border-t border-[var(--line)] py-10 sm:py-14">
              <Reveal>
                <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(115deg,var(--primary-strong),var(--primary)_68%,var(--accent))] p-8 text-white sm:p-12">
                  <div className="pointer-events-none absolute -top-[190px] right-[5%] size-[330px] rounded-full border border-white/20 shadow-[0_0_0_35px_rgba(255,255,255,0.04),0_0_0_75px_rgba(255,255,255,0.035)]" />
                  <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-3xl">
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                        {t("finalCta.eyebrow")}
                      </p>
                      <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                        {t("finalCta.title")}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                        {t("finalCta.subtitle")}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Link
                        href="/signup"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[var(--primary)] transition hover:-translate-y-px sm:w-auto"
                      >
                        {t("finalCta.primary")}{" "}
                        <ArrowRight className="size-4" />
                      </Link>
                      <Link
                        href="/login"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-transparent px-5 py-3 text-sm font-bold text-white transition hover:border-white sm:w-auto"
                      >
                        {t("finalCta.secondary")}
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>

            {/* SUBSCRIBE */}
            <section className="border-t border-[var(--line)] py-10 sm:py-14">
              <Reveal>
                <div className="mx-auto max-w-2xl text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                    {t("subscribe.eyebrow")}
                  </p>
                  <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
                    {t("subscribe.title")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                    {t("subscribe.subtitle")}
                  </p>
                  <SubscribeForm />
                  <p className="mt-3 text-xs text-[var(--muted)]">
                    {t("subscribe.privacyNote")}
                  </p>
                </div>
              </Reveal>
            </section>

            <LandingFooter />
          </div>
        </div>
      </div>

      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <div
          className="relative max-w-[240px] rounded-2xl rounded-br-md bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] shadow-[var(--shadow-card)]"
          style={{ animation: "wa-bubble-cycle 12s ease-in-out infinite" }}
        >
          <p className="text-[11px] font-semibold text-[var(--whatsapp)]">
            Mandaozi
          </p>
          <p className="mt-1 text-sm leading-relaxed">{t("whatsapp.bubble")}</p>
          <p className="mt-1 text-right text-[10px] text-[var(--muted)]">
            {t("whatsapp.time")}
          </p>
          <span className="absolute -bottom-2 right-4 border-[8px] border-transparent border-t-[var(--surface)] border-r-[var(--surface)]" />
        </div>

        <a
          href="https://wa.me/6281234567890"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("whatsapp.label")}
          className="group inline-flex h-14 w-14 items-center overflow-hidden rounded-full bg-[var(--whatsapp)] text-white shadow-[var(--shadow)] transition-[width,background-color] duration-300 ease-out hover:w-[176px] hover:bg-[var(--whatsapp-hover)]"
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
            {t("whatsapp.cta")}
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
  soonLabel,
}: {
  store: "App Store" | "Google Play";
  subtitle: string;
  soonLabel: string;
}) {
  return (
    <div
      aria-disabled="true"
      className="inline-flex w-full cursor-not-allowed items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-left opacity-95 sm:w-auto sm:min-w-[220px]"
    >
      <div className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-sm)]">
        <Download className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-[var(--ink)]">{store}</p>
          <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--primary)]">
            {soonLabel}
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
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/60 p-4 sm:border-0 sm:bg-transparent sm:p-0 sm:py-1">
      <div className="flex items-start gap-3 sm:block">
        <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] sm:size-11">
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--ink)] sm:mt-4 sm:text-base">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--muted)] sm:max-w-md">
            {description}
          </p>
        </div>
      </div>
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

function CourseBenefit({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-[18px] border border-[var(--line)] bg-[var(--surface)]/80 p-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-[var(--ink)]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function SubscribeForm() {
  const t = useTranslation("landing");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage(t("subscribe.invalidEmail"));
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      if (!res.ok) {
        throw new Error("subscribe_failed");
      }
      setStatus("success");
      setMessage(t("subscribe.success"));
      setEmail("");
    } catch {
      setStatus("error");
      setMessage(t("subscribe.error"));
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-6 w-full max-w-md" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="landing-subscribe-email">
          {t("subscribe.placeholder")}
        </label>
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            id="landing-subscribe-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={t("subscribe.placeholder")}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setMessage("");
              }
            }}
            disabled={status === "submitting" || status === "success"}
            className="h-12 w-full rounded-[13px] border border-[var(--line)] bg-[var(--surface)] pl-11 pr-4 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-[var(--primary)]/15 disabled:cursor-not-allowed disabled:opacity-70"
            aria-describedby={message ? "landing-subscribe-message" : undefined}
          />
        </div>
        <button
          type="submit"
          disabled={status === "submitting" || status === "success"}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[13px] bg-[var(--primary)] px-5 text-sm font-bold text-white shadow-[var(--shadow)] transition hover:-translate-y-px hover:bg-[var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {status === "submitting"
            ? t("subscribe.submitting")
            : t("subscribe.button")}
        </button>
      </div>
      {message ? (
        <p
          id="landing-subscribe-message"
          role="status"
          aria-live="polite"
          className={`mt-3 text-sm ${
            status === "success"
              ? "text-[var(--success)]"
              : "text-[var(--destructive,#dc2626)]"
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
