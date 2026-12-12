import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-[980px] space-y-4"
      aria-busy="true"
      aria-label="Loading lesson complete"
    >
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4 text-center">
        <Skeleton className="mx-auto h-14 w-14 rounded-full" />
        <Skeleton className="mx-auto h-8 w-56 max-w-full" />
        <Skeleton className="mx-auto h-4 w-full max-w-md" />
      </div>
    </section>
  );
}
