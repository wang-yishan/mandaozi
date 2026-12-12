import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-5"
      aria-busy="true"
      aria-label="Loading quest complete"
    >
      <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 text-center space-y-4">
        <Skeleton className="mx-auto h-16 w-16 rounded-full" />
        <Skeleton className="mx-auto h-9 w-64 max-w-full" />
        <Skeleton className="mx-auto h-4 w-full max-w-md" />
        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          {Array.from({ length: 3 }, (_, i) => `sk-${i}`).map((sk) => (
            <div
              key={sk}
              className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2"
            >
              <Skeleton className="mx-auto h-4 w-16" />
              <Skeleton className="mx-auto h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-2 pt-2">
          <Skeleton className="h-12 w-full sm:w-40 rounded-[14px]" />
          <Skeleton className="h-12 w-full sm:w-40 rounded-[14px]" />
        </div>
      </div>
    </section>
  );
}
