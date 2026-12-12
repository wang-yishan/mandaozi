import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="max-w-[980px] mx-auto space-y-4"
      aria-busy="true"
      aria-label="Loading missions"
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
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-10" />
        </div>
        <div className="grid gap-2 mt-4">
          {Array.from({ length: 5 }, (_, i) => `sk-${i}`).map((sk) => (
            <div
              key={sk}
              className="flex items-center justify-between p-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
            >
              <Skeleton className="h-4 w-48 max-w-[70%]" />
              <Skeleton className="h-4 w-14" />
            </div>
          ))}
        </div>
        <Skeleton className="h-12 w-full rounded-full mt-4" />
      </div>
    </section>
  );
}
