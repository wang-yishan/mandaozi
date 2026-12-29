/** Decorative Chinese lantern (Ref motif), token-driven. */
export function Lantern({
  className = "",
  delay = "0s",
  small = false,
}: {
  className?: string;
  delay?: string;
  small?: boolean;
}) {
  const w = small ? 44 : 58;
  return (
    <svg
      width={w}
      height={w * 1.5}
      viewBox="0 0 64 96"
      className={`animate-ref-sway ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <line
        x1="32"
        y1="0"
        x2="32"
        y2="10"
        stroke="var(--gold)"
        strokeWidth="2"
      />
      <rect x="24" y="10" width="16" height="6" rx="2" fill="var(--gold)" />
      <ellipse
        cx="32"
        cy="42"
        rx="31"
        ry="28"
        fill="var(--gold)"
        className="glow-dark"
      />
      <ellipse cx="32" cy="42" rx="26" ry="23" fill="var(--red)" />
      <ellipse
        cx="32"
        cy="42"
        rx="26"
        ry="23"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2"
      />
      <path
        d="M32 19 L32 65"
        stroke="var(--gold)"
        strokeWidth="1.2"
        opacity="0.8"
      />
      <path
        d="M18 21 Q20 42 18 63"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.1"
        opacity="0.8"
      />
      <path
        d="M46 21 Q44 42 46 63"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.1"
        opacity="0.8"
      />
      <text
        x="32"
        y="50"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill="var(--scene-window)"
        className="hanzi-display"
      >
        中
      </text>
      <rect x="24" y="65" width="16" height="6" rx="2" fill="var(--gold)" />
      <line
        x1="28"
        y1="71"
        x2="27"
        y2="92"
        stroke="var(--red)"
        strokeWidth="2"
      />
      <line
        x1="32"
        y1="71"
        x2="32"
        y2="95"
        stroke="var(--red)"
        strokeWidth="2"
      />
      <line
        x1="36"
        y1="71"
        x2="37"
        y2="92"
        stroke="var(--red)"
        strokeWidth="2"
      />
    </svg>
  );
}
