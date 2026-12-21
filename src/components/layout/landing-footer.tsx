"use client";

import { Sparkles } from "lucide-react";
import { CurrentYear } from "@/components/current-year";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

const productLinks = [
  { href: "/playground", key: "footer.productPlayground" },
  { href: "/courses", key: "footer.productCourses" },
  { href: "/kelas-mandarin", key: "footer.productClass" },
] as const;

const accountLinks = [
  { href: "/login", key: "footer.login" },
  { href: "/signup", key: "footer.signup" },
] as const;

const legalLinks = [
  { href: "/privacy", key: "footer.privacy" },
  { href: "/terms-and-conditions", key: "footer.terms" },
  { href: "/cookie-policy", key: "footer.cookiePolicy" },
] as const;

export function LandingFooter() {
  const t = useTranslation("landing");

  return (
    <footer className="border-t border-[var(--line)] py-10 sm:py-12">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.5fr_0.5fr_0.5fr] lg:gap-8">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-black tracking-tight text-[var(--ink)]"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg">Mandaozi</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            {t("footer.description")}
          </p>
          <p className="mt-4 text-sm font-medium text-[var(--ink)]">
            {t("footer.tagline")}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            {t("footer.product")}
          </p>
          <ul className="mt-4 space-y-3">
            {productLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-[var(--muted)] transition hover:text-[var(--primary)]"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            {t("footer.account")}
          </p>
          <ul className="mt-4 space-y-3">
            {accountLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-[var(--muted)] transition hover:text-[var(--primary)]"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/contact"
                className="text-sm text-[var(--muted)] transition hover:text-[var(--primary)]"
              >
                {t("footer.contact")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            {t("footer.legal")}
          </p>
          <ul className="mt-4 space-y-3">
            {legalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-[var(--muted)] transition hover:text-[var(--primary)]"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <CurrentYear /> Mandaozi. {t("footer.rightsReserved")}
        </p>
        <p className="text-[var(--muted)]">{t("footer.bottomNote")}</p>
      </div>
    </footer>
  );
}
