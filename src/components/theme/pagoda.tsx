/** Decorative pagoda silhouette (Ref motif), token-driven. */
export function Pagoda({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      aria-hidden="true"
      fill="var(--red)"
    >
      <polygon points="100,8 94,38 106,38" />
      <path d="M100 34 L72 58 H128 Z" />
      <rect x="86" y="58" width="28" height="18" rx="2" />
      <path d="M100 72 L58 100 H142 Z" />
      <rect x="76" y="100" width="48" height="24" rx="2" />
      <path d="M100 118 L42 152 H158 Z" />
      <rect x="64" y="152" width="72" height="30" rx="2" />
      <path d="M100 176 L30 212 H170 Z" />
      <rect x="56" y="208" width="88" height="12" rx="2" />
      <rect
        x="92"
        y="184"
        width="16"
        height="28"
        rx="8"
        fill="var(--surface)"
      />
      <rect
        x="82"
        y="130"
        width="12"
        height="16"
        rx="6"
        fill="var(--surface)"
        opacity="0.8"
      />
      <rect
        x="106"
        y="130"
        width="12"
        height="16"
        rx="6"
        fill="var(--surface)"
        opacity="0.8"
      />
      <rect
        x="90"
        y="84"
        width="8"
        height="12"
        rx="4"
        fill="var(--surface)"
        opacity="0.8"
      />
      <rect
        x="102"
        y="84"
        width="8"
        height="12"
        rx="4"
        fill="var(--surface)"
        opacity="0.8"
      />
    </svg>
  );
}
