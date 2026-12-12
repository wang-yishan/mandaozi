import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="max-w-[980px] mx-auto space-y-4"
      aria-busy="true"
      aria-label="Loading stats"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 6 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64 max-w-full" />
        <div className="grid grid-cols-7 gap-2 mt-4 items-end h-[160px]">
          {Array.from({ length: 7 }, (_, i) => `sk-${i}`).map((sk) => (
            <div key={sk} className="flex flex-col items-center gap-2">
              <Skeleton className="w-full rounded-full h-[120px]" />
              <Skeleton className="h-3 w-8" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
