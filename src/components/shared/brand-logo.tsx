import type { ReactNode } from "react";
import {
  MandaoziMark,
  type MandaoziMarkProps,
} from "@/components/shared/mandaozi-mark";

type BrandLogoSize = "xs" | "sm" | "md" | "lg";

const SIZES: Record<BrandLogoSize, { box: number; text: string; gap: string }> =
  {
    xs: { box: 28, text: "text-[13px] tracking-[0.16em]", gap: "gap-2" },
    sm: { box: 32, text: "text-sm tracking-[0.18em]", gap: "gap-2" },
    md: { box: 36, text: "text-lg tracking-tight", gap: "gap-2" },
    lg: { box: 56, text: "text-base tracking-[0.22em]", gap: "gap-3" },
  };

export type BrandLogoProps = {
  size?: BrandLogoSize;
  /** "auto" switches by theme (data-theme dark). "light" forces light mark for dark/purple surfaces. */
  variant?: "auto" | "dark" | "light";
  showWordmark?: boolean;
  /** Kept for API compatibility; MandaoziMark is inline SVG (no image preload). */
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  wordmarkClassName?: string;
};

function Mark({
  variant,
  size,
  className,
  decorative,
}: {
  variant: MandaoziMarkProps["variant"];
  size: number;
  className?: string;
  decorative: boolean;
}) {
  return (
    <MandaoziMark
      variant={variant}
      size={size}
      title={decorative ? "" : "Mandaozi"}
      className={className}
      aria-hidden={decorative ? true : undefined}
    />
  );
}

/**
 * Mandaozi brand lockup (inline SVG mark + wordmark). Presentation-only.
 * Source of truth for the mark: `mandaozi-mark.tsx`.
 */
export function BrandLogo({
  size = "md",
  variant = "auto",
  showWordmark = true,
  priority: _priority,
  className,
  imageClassName,
  wordmarkClassName,
}: BrandLogoProps): ReactNode {
  const s = SIZES[size];
  const markClass = `shrink-0 ${imageClassName ?? ""}`.trim();
  const decorative = showWordmark;

  return (
    <span
      className={`inline-flex items-center ${s.gap} ${className ?? ""}`.trim()}
    >
      {variant === "light" ? (
        <Mark
          variant="light"
          size={s.box}
          className={markClass}
          decorative={decorative}
        />
      ) : variant === "dark" ? (
        <Mark
          variant="brand"
          size={s.box}
          className={markClass}
          decorative={decorative}
        />
      ) : (
        <>
          <Mark
            variant="brand"
            size={s.box}
            className={`${markClass} dark:hidden`}
            decorative={decorative}
          />
          <Mark
            variant="light"
            size={s.box}
            className={`${markClass} hidden dark:block`}
            decorative={decorative}
          />
        </>
      )}
      {showWordmark ? (
        <span
          className={`font-black text-[var(--ink)] ${s.text} ${wordmarkClassName ?? ""}`.trim()}
        >
          Mandaozi
        </span>
      ) : null}
    </span>
  );
}
