import { Sparkles, Trophy } from "lucide-react";

export function RewardChip({ exp, badge }: { exp: number; badge?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">
        <Sparkles size={13} /> +{exp} EXP
      </span>
      {badge ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff7ed] px-2.5 py-1 text-xs font-bold text-[var(--warning)]">
          <Trophy size={13} /> {badge}
        </span>
      ) : null}
    </div>
  );
}
