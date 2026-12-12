import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-4"
      aria-busy="true"
      aria-label="Loading dao"
    >
      <div className="space-y-3">
        <div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-9 w-32" />
          <Skeleton className="mt-2 h-4 w-full max-w-xl" />
          <Skeleton className="mt-1 h-4 w-4/5 max-w-lg" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
            <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
          ))}
        </div>
      </div>

      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-4 w-full max-w-lg" />
          </div>
          <Skeleton className="h-11 w-32 rounded-[14px]" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-2.5 w-full rounded-full" />
        </div>
      </div>

      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
        <Skeleton className="h-5 w-40" />
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="flex items-center gap-3 rounded-2xl border border-[var(--line)] p-4"
          >
            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-9 w-24 rounded-xl shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}
