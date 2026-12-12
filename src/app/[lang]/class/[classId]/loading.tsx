import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="app-theme min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 sm:py-10" aria-busy="true" aria-label="Loading class preview">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] px-5 py-4 sm:px-6 space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-10 w-80 max-w-full" />
          <Skeleton className="h-4 w-56 max-w-full" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </main>
    </div>
  );
}
