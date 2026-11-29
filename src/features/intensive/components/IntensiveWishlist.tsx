import type { WishlistBatch } from "@/app/actions/intensive";

type Props = {
  batches: WishlistBatch[];
};

export function IntensiveWishlist({ batches }: Props) {
  if (batches.length === 0) {
    return (
      <div className="card p-6 text-center text-sm text-[var(--muted)]">
        Belum ada pendaftar.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {batches.map((batch) => (
        <div key={batch.batchNumber} className="card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--ink)]">
              Batch {batch.batchNumber}
            </h3>
            <span className="text-xs text-[var(--muted)]">
              {batch.names.length}/10
            </span>
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {batch.names.map((name, idx) => (
              <li
                key={`${batch.batchNumber}-${idx}-${name}`}
                className="py-2 text-sm text-[var(--ink)]"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
