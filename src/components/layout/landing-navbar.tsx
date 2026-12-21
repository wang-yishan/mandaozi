"use client";

import {
  ChevronDown,
  Gamepad2,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogIn,
  Menu,
  Sparkles,
  Tag,
  UserPlus,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppSession } from "@/features/auth/client/session-query";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

export function LandingNavbar() {
  const t = useTranslation("landing");
  const { data: session, isPending } = useAppSession();

  return (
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
          {/* Desktop nav */}
          <div className="hidden items-center gap-2 sm:flex">
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)] data-[popup-open]:text-[var(--ink)]">
                {t("nav.products")}
                <ChevronDown className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[240px]">
                <DropdownMenuLinkItem render={<Link href="/kelas-mandarin" />}>
                  <GraduationCap
                    className="size-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  {t("nav.productMandarinClass")}
                </DropdownMenuLinkItem>
                <DropdownMenuLinkItem render={<Link href={session?.user ? "/dashboard" : "/login"} />}>
                  <LayoutDashboard
                    className="size-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  {session?.user ? t("nav.openDashboard") : t("nav.productAppDashboard")}
                </DropdownMenuLinkItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link
              href="/playground"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              {t("nav.playground")}
            </Link>
            <Link
              href="/pricing"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              {t("nav.pricing")}
            </Link>
            <LanguageSwitcher />
            {isPending ? (
              <div className="size-9 animate-pulse rounded-full bg-[var(--line)]" />
            ) : session?.user ? (
              <Link
                href="/dashboard"
                aria-label={t("nav.openDashboard")}
                className="rounded-full transition hover:opacity-90"
              >
                <Avatar className="size-9 border border-[var(--line)]">
                  <AvatarImage
                    src={session.user.image || ""}
                    alt={session.user.name || "Avatar"}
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
                  {t("nav.login")}
                </Link>
                <Link
                  href="/signup"
                  className="hidden rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)] sm:inline-flex"
                >
                  {t("nav.signup")}
                </Link>
              </>
            )}
          </div>

          {/* Mobile nav */}
          <div className="flex items-center gap-2 sm:hidden">
            {isPending ? (
              <div className="size-9 animate-pulse rounded-full bg-[var(--line)]" />
            ) : session?.user ? (
              <Link
                href="/dashboard"
                aria-label={t("nav.openDashboard")}
                className="rounded-full transition hover:opacity-90"
              >
                <Avatar className="size-9 border border-[var(--line)]">
                  <AvatarImage
                    src={session.user.image || ""}
                    alt={session.user.name || "Avatar"}
                  />
                  <AvatarFallback className="bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary)]">
                    {(session.user.name || session.user.email || "U")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
              >
                {t("nav.login")}
              </Link>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={t("nav.menu")}
                className="inline-flex size-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
              >
                <Menu className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[260px]">
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Sparkles className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-black tracking-tight text-[var(--ink)]">
                    Mandaozi
                  </span>
                </div>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5">
                  <p className="mb-1 px-1 text-xs font-bold text-[var(--muted)]">
                    {t("nav.products")}
                  </p>
                </div>
                <DropdownMenuLinkItem render={<Link href="/kelas-mandarin" />}>
                  <GraduationCap
                    className="size-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  {t("nav.productMandarinClass")}
                </DropdownMenuLinkItem>
                <DropdownMenuLinkItem
                  render={<Link href={session?.user ? "/dashboard" : "/login"} />}
                >
                  <LayoutDashboard
                    className="size-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  {session?.user ? t("nav.openDashboard") : t("nav.productAppDashboard")}
                </DropdownMenuLinkItem>
                <DropdownMenuSeparator />
                <DropdownMenuLinkItem render={<Link href="/playground" />}>
                  <Gamepad2 className="size-4 text-[var(--muted)]" aria-hidden="true" />
                  {t("nav.playground")}
                </DropdownMenuLinkItem>
                <DropdownMenuLinkItem render={<Link href="/pricing" />}>
                  <Tag className="size-4 text-[var(--muted)]" aria-hidden="true" />
                  {t("nav.pricing")}
                </DropdownMenuLinkItem>
                <div className="px-2 py-2">
                  <p className="mb-2 flex items-center gap-2 px-1 text-xs font-bold text-[var(--muted)]">
                    <Languages className="size-3.5" aria-hidden="true" />
                    {t("nav.language")}
                  </p>
                  <LanguageSwitcher />
                </div>
                <DropdownMenuSeparator />
                {!isPending && session?.user ? (
                  <DropdownMenuLinkItem render={<Link href="/dashboard" />}>
                    <LayoutDashboard
                      className="size-4 text-[var(--muted)]"
                      aria-hidden="true"
                    />
                    {t("nav.openDashboard")}
                  </DropdownMenuLinkItem>
                ) : null}
                {!isPending && !session?.user ? (
                  <>
                    <DropdownMenuLinkItem render={<Link href="/login" />}>
                      <LogIn
                        className="size-4 text-[var(--muted)]"
                        aria-hidden="true"
                      />
                      {t("nav.login")}
                    </DropdownMenuLinkItem>
                    <DropdownMenuLinkItem render={<Link href="/signup" />}>
                      <UserPlus
                        className="size-4 text-[var(--muted)]"
                        aria-hidden="true"
                      />
                      {t("nav.signup")}
                    </DropdownMenuLinkItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
