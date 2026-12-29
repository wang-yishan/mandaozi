"use client";

import {
  Gamepad2,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppearanceControls } from "@/components/shared/appearance-controls";
import { useAppSession } from "@/features/auth/client/session-query";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";
import { Link } from "@/i18n/navigation";
import { useAppTheme } from "@/themes/use-app-theme";

function LogoMark({ className = "text-[30px]" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`hanzi-display relative inline-block shrink-0 font-black leading-none text-[var(--ink)] ${className}`}
    >
      你
      <span className="absolute -right-[0.16em] top-[0.06em] h-[0.11em] w-[0.44em] -rotate-[24deg] rounded-full bg-[var(--red)]" />
      <span className="absolute right-[0.03em] top-[0.30em] h-[0.09em] w-[0.09em] rounded-full bg-[var(--gold)]" />
    </span>
  );
}

type MenuLink =
  | { kind: "anchor"; href: string; label: string; icon: typeof Gamepad2 }
  | { kind: "route"; href: string; label: string; icon: typeof Gamepad2 };

function MenuLinkItem({
  item,
  onClick,
}: {
  item: MenuLink;
  onClick: () => void;
}) {
  const Icon = item.icon;
  const cls =
    "group flex min-h-[52px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-bold transition hover:bg-[var(--surface2)] active:bg-[var(--surface2)]";
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--gold-ink)] transition group-hover:bg-[var(--gold)] group-hover:text-[var(--gold-on)]">
        <Icon size={19} />
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{item.label}</span>
    </>
  );
  if (item.kind === "route") {
    return (
      <Link href={item.href} onClick={onClick} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <a href={item.href} onClick={onClick} className={cls}>
      {content}
    </a>
  );
}

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { data: session } = useAppSession();
  const { resolvedMode, setMode } = useAppTheme();
  const signedIn = Boolean(session?.user?.id);

  const close = () => setOpen(false);
  const isDark = resolvedMode === "dark";
  const toggleMode = () => setMode(isDark ? "light" : "dark");

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const inlineLinks = [
    { label: "Kenapa Mandaozi", href: "#kenapa" },
    { label: "Playground", href: "#playground" },
    { label: "Komunitas", href: "#komunitas" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky z-40 border-b border-[var(--line)] backdrop-blur-md"
      style={{ top: 0, background: "var(--header)" }}
    >
      <div className="relative mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <a
          href="#atas"
          className="flex min-h-11 shrink-0 items-center gap-2"
          aria-label="Mandaozi"
        >
          <LogoMark className="text-[30px] sm:text-[34px]" />
          <span className="font-display text-[22px] font-extrabold tracking-tight sm:text-2xl">
            Mandaozi
          </span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden flex-1 items-center justify-center gap-1 lg:flex"
        >
          {inlineLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-bold text-[var(--muted)] transition hover:bg-[var(--surface2)] hover:text-[var(--ink)]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <button
            type="button"
            onClick={toggleMode}
            aria-pressed={isDark}
            aria-label={isDark ? "Terang" : "Gelap"}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--gold)]"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-extrabold transition hover:border-[var(--gold)] sm:px-5"
          >
            {signedIn ? "Dashboard" : "Masuk"}
          </Link>
          <a
            href="#playground"
            className="hidden min-h-11 items-center rounded-full bg-[var(--red)] px-5 text-sm font-extrabold text-white shadow-[0_10px_24px_var(--shadow-tint)] transition hover:-translate-y-0.5 xl:inline-flex"
          >
            Mulai Belajar
          </a>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-utama"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 transition ${
              open
                ? "border-[var(--red)] bg-[var(--red)] text-white"
                : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"
            }`}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <nav
            id="menu-utama"
            aria-label="Menu utama"
            className="animate-ref-menu absolute right-4 top-[calc(100%+8px)] max-h-[calc(100dvh-6rem)] w-[min(23rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-4 shadow-[0_28px_60px_var(--shadow-tint)] sm:right-6 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-2 pb-4 pt-1">
              <span className="flex items-center gap-2.5">
                <LogoMark className="text-[28px]" />
                <span className="font-display text-base font-extrabold tracking-[0.22em]">
                  Mandaozi
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  close();
                  buttonRef.current?.focus();
                }}
                aria-label="Tutup menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] transition hover:border-[var(--gold)]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="px-3 pb-1 pt-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
              Produk
            </p>
            <div className="grid gap-0.5">
              <MenuLinkItem
                item={{
                  kind: "anchor",
                  href: "#kelas",
                  icon: GraduationCap,
                  label: "Kelas Mandarin",
                }}
                onClick={close}
              />
              <MenuLinkItem
                item={{
                  kind: "route",
                  href: "/dashboard",
                  icon: LayoutDashboard,
                  label: "Masuk ke Dashboard",
                }}
                onClick={close}
              />
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid gap-0.5">
              <MenuLinkItem
                item={{
                  kind: "anchor",
                  href: "#playground",
                  icon: Gamepad2,
                  label: "Playground",
                }}
                onClick={close}
              />
              <MenuLinkItem
                item={{
                  kind: "route",
                  href: "/courses",
                  icon: GraduationCap,
                  label: "Lihat Kursus",
                }}
                onClick={close}
              />
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid gap-3 px-3 py-1">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[15px] font-bold">
                  <Languages
                    size={19}
                    className="shrink-0 text-[var(--muted)]"
                  />{" "}
                  Bahasa
                </span>
                <LanguageSwitcher />
              </div>{" "}
              <div>
                <AppearanceControls compact />
              </div>
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid grid-cols-2 gap-2.5 px-1 pb-1">
              <Link
                href="/login"
                onClick={close}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] px-3 text-sm font-extrabold transition hover:border-[var(--gold)]"
              >
                <LogIn size={17} className="shrink-0" /> Masuk
              </Link>
              <Link
                href="/signup"
                onClick={close}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-3 text-sm font-extrabold text-white shadow-[0_10px_24px_var(--shadow-tint)] transition hover:-translate-y-0.5"
              >
                <UserPlus size={17} className="shrink-0" /> Daftar
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
