"use client";

import { Cookie, Settings2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useConsent } from "./consent-provider";

function getLocale(pathname: string) {
  return pathname.startsWith("/en") ? "en" : "id";
}

const copy = {
  en: {
    title: "Cookie settings",
    body: "We use essential cookies to keep Mandaozi working. With your permission, we also use analytics to improve performance.",
    accept: "Accept analytics",
    reject: "Essential only",
    policy: "Cookie Policy",
    settings: "Cookie settings",
    close: "Close",
  },
  id: {
    title: "Pengaturan cookie",
    body: "Kami menggunakan cookie penting agar Mandaozi berfungsi. Dengan izin Anda, kami juga menggunakan analitik untuk meningkatkan kinerja.",
    accept: "Terima analitik",
    reject: "Hanya yang penting",
    policy: "Kebijakan Cookie",
    settings: "Pengaturan cookie",
    close: "Tutup",
  },
} as const;

export function ConsentBanner({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { choice, accept, reject, openSettings } = useConsent();
  const pathname = usePathname() || "/id";
  const locale = getLocale(pathname);
  const t = copy[locale];
  const policyHref = `/${locale}/cookie-policy`;

  return (
    <>
      {choice !== null && !open ? (
        <button
          type="button"
          onClick={openSettings}
          className="fixed bottom-4 left-4 z-[60] inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--muted)] shadow-[var(--shadow-card)] transition hover:text-[var(--ink)]"
          aria-label={t.settings}
        >
          <Settings2 className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">{t.settings}</span>
        </button>
      ) : null}

      {open ? (
        <div className="fixed inset-x-0 bottom-0 z-[70] p-4 sm:p-6">
          <div
            role="dialog"
            aria-label={t.title}
            aria-modal="false"
            className="mx-auto max-w-3xl rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <Cookie className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-[var(--ink)]">
                  {t.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {t.body}
                </p>
                <a
                  href={policyHref}
                  className="mt-2 inline-flex text-sm font-semibold text-[var(--primary)] underline underline-offset-2"
                >
                  {t.policy}
                </a>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              {choice !== null ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                >
                  {t.close}
                </button>
              ) : null}
              <button
                type="button"
                onClick={reject}
                className="inline-flex items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]/40"
              >
                {t.reject}
              </button>
              <button
                type="button"
                onClick={accept}
                className="inline-flex items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--primary-strong)]"
              >
                {t.accept}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
