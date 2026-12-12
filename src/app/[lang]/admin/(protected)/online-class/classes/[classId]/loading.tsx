import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-w-0 max-w-full space-y-6 pb-8" aria-busy="true" aria-label="Loading class detail">
      <section className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-72 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-11 w-36 rounded-xl" />
            <Skeleton className="h-11 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/70 p-4 space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-16" />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-full max-w-2xl" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </section>

      {Array.from({ length: 3 }, (_, i) => (
        <section key={i} className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full max-w-lg" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </section>
      ))}
    </div>
  );
}
