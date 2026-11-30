import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[1100px] space-y-5"
      aria-busy="true"
      aria-label="Loading world map"
    >
      <Skeleton className="h-5 w-40" />
      <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-10 w-72 max-w-full" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 min-w-[220px] space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-2.5 w-full rounded-full" />
            <Skeleton className="h-3 w-40" />
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>

      <div className="grid gap-4">
        {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, j) => `sk-${j}`).map((sk) => (
                <div
                  key={sk}
                  className="rounded-2xl border border-[var(--line)] p-4 space-y-3"
                >
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-9 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
