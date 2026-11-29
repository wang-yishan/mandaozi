import { listIntensiveWishlistAction } from "@/app/actions/intensive";
import { IntensiveRegistrationForm } from "@/features/intensive/components/IntensiveRegistrationForm";
import { IntensiveWishlist } from "@/features/intensive/components/IntensiveWishlist";

export const instant = false;

export default async function KelasIntensivePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ ref }, batches] = await Promise.all([
    searchParams,
    listIntensiveWishlistAction(),
  ]);
  const initialReferralCode = typeof ref === "string" ? ref : undefined;

  return (
    <div className="app-theme min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-[var(--ink)] sm:text-3xl">
            Kelas Intensive
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Daftar untuk mengikuti kelas intensive. Tanggal belajar akan dibagi setelah pembayaran.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <IntensiveRegistrationForm initialReferralCode={initialReferralCode} />
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold text-[var(--ink)]">
              Wishlist per Batch
            </h2>
            <IntensiveWishlist batches={batches} />
          </div>
        </div>
      </div>
    </div>
  );
}
