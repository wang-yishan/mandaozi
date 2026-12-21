"use client";

import { X } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

type Props = {
  open: boolean;
  variant: "auth" | "preview";
  onClose: () => void;
};

export function CommunityAccessModal({ open, variant, onClose }: Props) {
  const t = useTranslation("community");
  if (!open) return null;

  const isAuth = variant === "auth";

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: backdrop overlay */}
      <div
        className="fixed inset-0 z-[80] bg-black/45 grid items-end sm:items-center justify-items-center p-0 sm:p-4"
        role="button"
        tabIndex={0}
        aria-label={t("preview.close")}
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Escape" || e.key === "Enter") onClose();
        }}
      >
        <div
          className="bg-[var(--surface)] w-full max-w-[520px] rounded-t-[28px] sm:rounded-[28px] p-6 border border-[var(--line)]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                {t("preview.badge")}
              </p>
              <h2 className="mt-2 text-[22px] font-black text-[var(--ink)]">
                {isAuth ? t("preview.authTitle") : t("preview.noticeTitle")}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[var(--bg)] grid place-items-center text-[var(--ink)]"
              aria-label={t("preview.close")}
            >
              <X size={20} />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            {isAuth ? t("preview.authDesc") : t("preview.noticeDesc")}
          </p>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {isAuth ? (
              <>
                <Link
                  href={"/signup?next=/community" as any}
                  className="min-h-[48px] rounded-full bg-[var(--primary)] text-white font-bold text-sm inline-flex items-center justify-center px-5"
                >
                  {t("preview.register")}
                </Link>
                <Link
                  href={"/login?next=/community" as any}
                  className="min-h-[48px] rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-bold text-sm inline-flex items-center justify-center px-5"
                >
                  {t("preview.signIn")}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/community"
                  className="min-h-[48px] rounded-full bg-[var(--primary)] text-white font-bold text-sm inline-flex items-center justify-center px-5"
                >
                  {t("preview.openFull")}
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] font-bold text-sm px-5"
                >
                  {t("preview.stayHere")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
