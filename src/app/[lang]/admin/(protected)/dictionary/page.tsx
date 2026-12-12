import { BookOpen } from "lucide-react";

export default function AdminDictionaryManagementPage() {
  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
          <BookOpen size={14} className="text-[var(--primary)]" />
          Admin
        </div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Words Dictionary Management
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Kelola kata dan konten kamus.
        </p>
      </header>

      <section className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <BookOpen size={22} />
        </div>
        <p className="font-bold">Dictionary Management</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Halaman ini siap dikembangkan.
        </p>
      </section>
    </div>
  );
}
