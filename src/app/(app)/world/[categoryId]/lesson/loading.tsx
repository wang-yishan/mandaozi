import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-4"
      aria-busy="true"
      aria-label="Loading lesson"
    >
      <Skeleton className="h-5 w-32" />
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
        <Skeleton className="h-8 w-56 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    </section>
  );
}
