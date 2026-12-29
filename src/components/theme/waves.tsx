/** Decorative wave divider (Ref motif), token-driven. */
export function Waves({
  flip = false,
  className = "",
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-none ${flip ? "rotate-180" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 90"
        className="block h-[52px] w-full sm:h-[72px]"
        preserveAspectRatio="none"
      >
        <path
          d="M0 55 Q90 15 180 55 T360 55 T540 55 T720 55 T900 55 T1080 55 T1260 55 T1440 55 V90 H0 Z"
          fill="var(--red)"
          opacity="0.18"
        />
        <path
          d="M0 68 Q90 32 180 68 T360 68 T540 68 T720 68 T900 68 T1080 68 T1260 68 T1440 68 V90 H0 Z"
          fill="var(--red)"
        />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <circle
            key={i}
            cx={60 + i * 120}
            cy="80"
            r="4"
            fill="var(--bg)"
            opacity="0.55"
          />
        ))}
      </svg>
    </div>
  );
}
