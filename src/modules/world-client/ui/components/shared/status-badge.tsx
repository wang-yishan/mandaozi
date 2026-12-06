import type { QuestState, QuestType, WorldStatus } from "../../../types/world";

const STATUS_STYLES: Record<WorldStatus, string> = {
  locked: "bg-[var(--line)] text-[var(--muted)]",
  available: "bg-[var(--primary-soft)] text-[var(--primary)]",
  in_progress: "bg-[#fff7ed] text-[var(--warning)]",
  completed: "bg-[var(--success-bg)] text-[var(--success)]",
};

const STATUS_LABELS: Record<WorldStatus, string> = {
  locked: "Locked",
  available: "Available",
  in_progress: "In Progress",
  completed: "Completed",
};

export function WorldStatusBadge({
  status,
}: {
  status: WorldStatus | QuestState;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.04em] ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const TYPE_STYLES: Record<QuestType, string> = {
  main: "bg-[var(--primary-soft)] text-[var(--primary)]",
  side: "bg-[var(--accent-soft)] text-[var(--accent)]",
  challenge: "bg-[#fff7ed] text-[var(--warning)]",
};

const TYPE_LABELS: Record<QuestType, string> = {
  main: "Main Quest",
  side: "Side Quest",
  challenge: "Challenge",
};

export function QuestTypeBadge({ type }: { type: QuestType }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.04em] ${TYPE_STYLES[type]}`}
    >
      {TYPE_LABELS[type]}
    </span>
  );
}
