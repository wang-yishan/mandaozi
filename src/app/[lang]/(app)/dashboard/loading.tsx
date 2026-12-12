import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section className="space-y-4" aria-busy="true" aria-label="Loading home">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>

      <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-72 max-w-full" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-4/5 max-w-lg" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-12 w-40 rounded-[14px]" />
              <Skeleton className="h-12 w-36 rounded-[14px]" />
            </div>
          </div>
          <Skeleton className="h-32 w-full sm:w-56 rounded-[20px]" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <Skeleton className="h-6 w-36" />
          {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
            <div key={sk} className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
