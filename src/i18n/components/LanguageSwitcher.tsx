"use client";

import { useLocale } from "@/i18n/hooks";
import { useTransition } from "react";
import { usePathname, useRouter } from "../navigation";
import { routing, type AppLocale } from "../routing";
import { setPreferredLocaleAction } from "@/app/actions/locale";
import { useAppSession } from "@/features/auth/client/session-query";

const labels: Record<AppLocale, string> = {
  id: "ID",
  en: "EN",
};

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const { data: session } = useAppSession();

  function onChange(next: AppLocale) {
    if (next === locale) return;
    // Persist for guests; next-intl middleware also respects NEXT_LOCALE.
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
    // Persist for logged-in users (fire-and-forget).
    if (session?.user?.id) {
      void setPreferredLocaleAction(next).catch(() => undefined);
    }
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  }

  return (
    <div
      className={className ?? "inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] p-1"}
      role="group"
      aria-label="Language"
    >
      {routing.locales.map((loc) => {
        const active = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            aria-pressed={active}
            disabled={pending}
            onClick={() => onChange(loc)}
            className={`min-h-[36px] min-w-[44px] rounded-full px-2 text-xs font-bold transition-colors ${
              active
                ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            {labels[loc]}
          </button>
        );
      })}
    </div>
  );
}
