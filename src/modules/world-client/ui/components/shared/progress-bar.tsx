interface Props {
  value: number;
  className?: string;
  tone?: "primary" | "success";
}

export function ProgressBar({
  value,
  className = "",
  tone = "primary",
}: Props) {
  const safe = Math.max(0, Math.min(100, value));
  const color =
    tone === "success" ? "bg-[var(--success)]" : "bg-[var(--primary)]";
  return (
    <div
      className={`h-2.5 overflow-hidden rounded-full bg-[var(--line)] ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${color}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}
