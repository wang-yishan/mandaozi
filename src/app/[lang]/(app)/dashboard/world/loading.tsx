import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[1100px] space-y-5"
      aria-busy="true"
      aria-label="Loading world"
    >
      <div className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-3">
            <Skeleton className="h-7 w-36 rounded-full" />
            <Skeleton className="h-10 w-full max-w-xl" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-4/5 max-w-xl" />
            <div className="flex flex-wrap gap-2 pt-2">
              <Skeleton className="h-12 w-44 rounded-[14px]" />
              <Skeleton className="h-12 w-36 rounded-[14px]" />
            </div>
          </div>
          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 min-w-[220px] space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-full" />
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
            className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--surface)]"
          >
            <div className="grid gap-0 md:grid-cols-[280px_1fr]">
              <div className="min-h-[140px] p-5 space-y-3 border-b md:border-b-0 md:border-r border-[var(--line)]">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-40" />
              </div>
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-6 w-28 rounded-full" />
                    <Skeleton className="h-4 w-full max-w-lg" />
                    <Skeleton className="h-4 w-4/5 max-w-md" />
                  </div>
                  <Skeleton className="h-10 w-28 rounded-[14px]" />
                </div>
                <Skeleton className="h-2.5 w-full rounded-full" />
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 3 }, (_, j) => `sk-${j}`).map((sk) => (
                    <Skeleton key={sk} className="h-16 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
