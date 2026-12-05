"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { adminChangePasswordAction } from "@/features/auth/server/admin/actions";

export function AdminChangePasswordForm({ username }: { username: string }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak sama.");
      return;
    }

    startTransition(async () => {
      const result = await adminChangePasswordAction(
        currentPassword,
        newPassword,
      );
      if (!result.ok) {
        setError(
          result.error === "UNAUTHORIZED"
            ? "Sesi admin tidak valid. Silakan login ulang."
            : result.error,
        );
        return;
      }
      router.push("/admin");
      router.refresh();
    });
  }

  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="mb-6">
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <ShieldCheck size={22} />
        </div>
        <h1 className="text-2xl font-black">Ganti Password</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Akun <span className="font-bold text-[var(--ink)]">{username}</span>{" "}
          wajib mengganti password sebelum masuk ke area admin.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold">
            Password Saat Ini
          </span>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold">Password Baru</span>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            required
            minLength={4}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold">
            Konfirmasi Password Baru
          </span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            required
            minLength={4}
          />
        </label>

        {error ? (
          <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-60"
        >
          {isPending ? <Loader2 size={18} className="animate-spin" /> : null}
          Simpan Password Baru
        </button>
      </form>
    </div>
  );
}
