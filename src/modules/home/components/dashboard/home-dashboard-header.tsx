import type { CultivationProfile } from "../../types/dashboard";

interface HomeDashboardHeaderProps {
  profile: Pick<CultivationProfile, "greetingName" | "rank" | "level">;
}

export function HomeDashboardHeader({ profile }: HomeDashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[var(--muted)]">
          Welcome back, {profile.greetingName}!
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--ink)] sm:text-[2rem]">
          Your learning command center
        </h1>
        <p className="max-w-2xl text-sm text-[var(--muted)] sm:text-base">
          Track your progress, focus on the next right lesson, and keep your
          Mandarin journey moving forward.
        </p>
      </div>
      <div className="lg:hidden">
        <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-[var(--muted)]">
          {profile.rank} · Level {String(profile.level).padStart(2, "0")}
        </div>
      </div>
    </header>
  );
}
