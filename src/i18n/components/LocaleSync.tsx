"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/i18n/hooks";
import { usePathname, useRouter } from "../navigation";
import { isAppLocale, type AppLocale } from "../routing";
import { getPreferredLocaleAction } from "@/app/actions/locale";
import { useAppSession } from "@/features/auth/client/session-query";

/**
 * Syncs the logged-in user's saved locale preference.
 * - If profile has a preferred locale different from current URL locale,
 *   switch to it (profile wins on first authenticated load).
 */
export function LocaleSync() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useAppSession();
  const doneRef = useRef(false);

  useEffect(() => {
    if (doneRef.current) return;
    if (!session?.user?.id) return;
    doneRef.current = true;

    void (async () => {
      try {
        const preferred = await getPreferredLocaleAction();
        if (!preferred || !isAppLocale(preferred)) return;
        if (preferred === locale) return;
        document.cookie = `NEXT_LOCALE=${preferred};path=/;max-age=31536000;samesite=lax`;
        router.replace(pathname, { locale: preferred as AppLocale });
      } catch {
        // ignore sync errors
      }
    })();
  }, [session?.user?.id, locale, pathname, router]);

  return null;
}
