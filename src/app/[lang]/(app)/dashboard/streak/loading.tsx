import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="max-w-[980px] mx-auto space-y-4"
      aria-busy="true"
      aria-label="Loading streak"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
          <Skeleton key={sk} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
          <div
            key={sk}
            className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-24" />
          </div>
        ))}
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <Skeleton className="h-6 w-40" />
        <div className="grid grid-cols-7 gap-2 mt-4">
          {Array.from({ length: 14 }, (_, i) => `sk-${i}`).map((sk) => (
            <Skeleton key={sk} className="aspect-square rounded-xl" />
          ))}
        </div>
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <Skeleton className="h-6 w-56" />
        <div className="grid gap-2 mt-4">
          {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
            <div
              key={sk}
              className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg)] border border-[var(--line)]"
            >
              <Skeleton className="h-4 w-40 max-w-[70%]" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
