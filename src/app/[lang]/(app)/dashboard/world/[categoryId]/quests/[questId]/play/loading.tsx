import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-4"
      aria-busy="true"
      aria-label="Loading quest play"
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2.5 w-full rounded-full" />
        </div>
        <Skeleton className="h-8 w-full max-w-lg" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <div className="grid gap-3 pt-2">
          {Array.from({ length: 4 }, (_, i) => `sk-${i}`).map((sk) => (
            <Skeleton key={sk} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-11 w-28 rounded-[14px]" />
          <Skeleton className="h-11 w-32 rounded-[14px]" />
        </div>
      </div>
    </section>
  );
}
