/** Decorative cloud (Ref motif), token-driven. */
export function Cloud({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 120 54"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <g fill="var(--line)" opacity="0.55">
        <ellipse cx="32" cy="34" rx="22" ry="12" />
        <ellipse cx="58" cy="28" rx="20" ry="16" />
        <ellipse cx="82" cy="34" rx="18" ry="12" />
        <rect x="24" y="30" width="64" height="16" rx="8" />
      </g>
    </svg>
  );
}
