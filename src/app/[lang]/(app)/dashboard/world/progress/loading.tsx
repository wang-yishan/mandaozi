import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[1100px] space-y-5"
      aria-busy="true"
      aria-label="Loading world progress"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => `sk-${i}`).map((sk) => (
            <div
              key={sk}
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 space-y-2"
            >
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
            <div className="grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 2 }, (_, j) => `sk-${j}`).map((sk) => (
                <Skeleton key={sk} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
