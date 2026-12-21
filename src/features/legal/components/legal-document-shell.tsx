import { ArrowUp, Scale } from "lucide-react";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";
import { Link } from "@/i18n/navigation";
import type { LegalDocument, LegalSection } from "../types";
import { LegalSectionBlock } from "./legal-section";
import { MobileToc } from "./mobile-toc";

export type LegalDocKey =
  | "privacy"
  | "terms"
  | "contact"
  | "community-guidelines"
  | "cookie-policy"
  | "refunds";

export type LegalNavItem = {
  key: LegalDocKey;
  href: string;
  label: string;
};

function TocList({
  sections,
  label,
}: {
  sections: LegalSection[];
  label: string;
}) {
  return (
    <nav aria-label={label} className="hidden lg:block">
      <div className="sticky top-24 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
          {label}
        </p>
        <ol className="mt-3 space-y-1">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="flex gap-3 rounded-lg px-2 py-2 text-sm text-[var(--muted)] transition hover:bg-[var(--bg)] hover:text-[var(--ink)]"
              >
                <span className="w-5 shrink-0 font-semibold text-[var(--primary)]">
                  {index + 1}.
                </span>
                <span className="leading-snug">
                  {section.title.replace(/^\d+\.\s*/, "")}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

function NavLinks({
  navItems,
  active,
  className,
}: {
  navItems: LegalNavItem[];
  active: LegalDocKey;
  className?: string;
}) {
  return (
    <nav aria-label="Legal" className={className}>
      {navItems.map((item) => {
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition ${
              isActive
                ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LegalDocumentShell({
  active,
  doc,
  navItems,
}: {
  active: LegalDocKey;
  doc: LegalDocument;
  navItems: LegalNavItem[];
}) {
  const intro = doc.intro
    .split("\n\n")
    .map((part) => part.trim())
    .filter(Boolean);
  const tocLabel = doc.meta.tocLabel ?? "On this page";
  const relatedLabel = doc.meta.relatedLabel ?? "Legal documents";

  return (
    <div
      id="top"
      className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]"
    >
      <header className="sticky top-0 z-40 border-b border-[var(--line)]/70 bg-[var(--bg)]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-black tracking-tight"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Scale className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg">Mandaozi</span>
          </Link>
          <div className="hidden items-center gap-2 lg:flex">
            <NavLinks
              navItems={navItems}
              active={active}
              className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1"
            />
            <LanguageSwitcher />
          </div>
          <div className="lg:hidden">
            <LanguageSwitcher />
          </div>
        </div>
        <div className="border-t border-[var(--line)]/60 lg:hidden">
          <NavLinks
            navItems={navItems}
            active={active}
            className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 py-2"
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
            Mandaozi
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">
            {doc.meta.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            {doc.meta.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
              {doc.meta.updatedLabel}: {doc.meta.updatedDate}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
              {`${doc.sections.length} ${doc.meta.sectionsLabel ?? "sections"}`}
            </span>
          </div>
          <div className="mt-6 space-y-3 border-t border-[var(--line)] pt-6">
            {intro.map((paragraph) => (
              <p
                key={paragraph}
                className="max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-6 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-6">
          <div className="space-y-4">
            <MobileToc label={tocLabel} sections={doc.sections} />
            <TocList label={tocLabel} sections={doc.sections} />
          </div>

          <div className="mt-4 space-y-4 lg:mt-0">
            {doc.sections.map((section, index) => (
              <LegalSectionBlock
                key={section.id}
                section={section}
                index={index}
              />
            ))}

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {relatedLabel}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {navItems
                  .filter((item) => item.key !== active)
                  .map((item) => (
                    <Link
                      key={item.key}
                      href={item.href}
                      className="inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                    >
                      {item.label}
                    </Link>
                  ))}
              </div>
              <div className="mt-4 border-t border-[var(--line)] pt-4">
                <a
                  href="#top"
                  className="inline-flex items-center gap-2 rounded-xl px-1 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                  {doc.meta.backToTop}
                </a>
              </div>
            </div>

            {doc.meta.closing ? (
              <p className="pb-4 text-center text-xs text-[var(--muted)]">
                {doc.meta.closing}
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
