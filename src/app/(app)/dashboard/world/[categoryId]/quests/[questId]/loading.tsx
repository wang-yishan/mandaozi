import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-5"
      aria-busy="true"
      aria-label="Loading quest"
    >
      <Skeleton className="h-5 w-36" />
      <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--surface)]">
        <div className="p-5 sm:p-7 space-y-4 border-b border-[var(--line)]">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
          <Skeleton className="h-9 w-full max-w-lg" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <Skeleton className="h-4 w-4/5 max-w-xl" />
          <Skeleton className="h-8 w-40 rounded-full" />
        </div>
        <div className="p-5 sm:p-7 space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            {Array.from({ length: 2 }, (_, i) => `sk-${i}`).map((sk) => (
              <div key={sk} className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
              <div
                key={sk}
                className="flex items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3"
              >
                <Skeleton className="h-4 w-4 mt-0.5 rounded-full shrink-0" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-12 w-full sm:w-48 rounded-[14px]" />
        </div>
      </div>
    </section>
  );
}
