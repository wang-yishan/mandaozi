import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[1100px] space-y-4"
      aria-busy="true"
      aria-label="Loading world"
    >
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-full max-w-md" />
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
    </section>
  );
}
