"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import {
  intensiveRegistrationSchema,
  type IntensiveRegistrationInput,
  normalizeReferralCode,
} from "@/features/intensive/schemas";
import {
  registerIntensiveAction,
  validateReferralCodeAction,
} from "@/app/actions/intensive";

type Props = {
  onRegistered?: () => void;
  initialReferralCode?: string;
};

export function IntensiveRegistrationForm({
  onRegistered,
  initialReferralCode,
}: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [referralStatus, setReferralStatus] = useState<
    "idle" | "checking" | "valid" | "invalid" | "empty"
  >("idle");

  const form = useForm<IntensiveRegistrationInput>({
    resolver: zodResolver(
      intensiveRegistrationSchema,
    ) as Resolver<IntensiveRegistrationInput>,
    defaultValues: {
      fullName: "",
      age: undefined as unknown as number,
      phoneNumber: "",
      referralCode: initialReferralCode
        ? normalizeReferralCode(initialReferralCode)
        : undefined,
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  useEffect(() => {
    const code = form.getValues("referralCode");
    if (code && code.trim().length > 0) {
      void (async () => {
        setReferralStatus("checking");
        const res = await validateReferralCodeAction(code);
        if (res.valid) {
          setReferralStatus("valid");
          form.clearErrors("referralCode");
        } else {
          setReferralStatus("invalid");
          form.setError("referralCode", { message: "Kode referral tidak valid." });
        }
      })();
    }
    // only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checkReferralCode() {
    const raw = form.getValues("referralCode");
    const code = (raw ?? "").trim();
    if (!code) {
      setReferralStatus("empty");
      form.clearErrors("referralCode");
      return true;
    }
    setReferralStatus("checking");
    const res = await validateReferralCodeAction(normalizeReferralCode(code));
    if (res.valid) {
      setReferralStatus("valid");
      form.clearErrors("referralCode");
      return true;
    }
    setReferralStatus("invalid");
    form.setError("referralCode", { message: "Kode referral tidak valid." });
    return false;
  }

  async function onSubmit(values: IntensiveRegistrationInput) {
    setServerError(null);
    setSuccessMsg(null);

    // validate referral first (client precheck) if provided
    if (values.referralCode && values.referralCode.trim().length > 0) {
      const ok = await checkReferralCode();
      if (!ok) return;
    } else {
      setReferralStatus("empty");
    }

    const res = await registerIntensiveAction({
      fullName: values.fullName,
      age: values.age,
      phoneNumber: values.phoneNumber,
      referralCode: values.referralCode,
    });

    if (!res.ok) {
      setServerError(res.error);
      if (res.field) {
        form.setError(res.field, { message: res.error });
      }
      return;
    }

    setSuccessMsg(
      `Pendaftaran berhasil. Kamu masuk Batch ${res.batchNumber}.`,
    );
    form.reset();
    setReferralStatus("idle");
    onRegistered?.();
  }

  return (
    <div className="card p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-black text-[var(--ink)]">Daftar Kelas Intensive</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Isi data di bawah ini untuk masuk wishlist.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">
            Nama
          </span>
          <input
            type="text"
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            placeholder="Nama lengkap"
            {...form.register("fullName")}
          />
          {form.formState.errors.fullName && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {form.formState.errors.fullName.message}
            </p>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">
            Usia
          </span>
          <input
            type="number"
            min={6}
            max={70}
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            placeholder="Contoh: 18"
            {...form.register("age")}
          />
          {form.formState.errors.age && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {form.formState.errors.age.message}
            </p>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">
            No HP / WhatsApp
          </span>
          <input
            type="text"
            className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            placeholder="Contoh: 081234567890 atau +628..."
            {...form.register("phoneNumber")}
          />
          {form.formState.errors.phoneNumber && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {form.formState.errors.phoneNumber.message}
            </p>
          )}
        </label>

        <div className="block">
          <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">
            Kode Referral (opsional)
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              placeholder="Masukkan kode jika ada"
              {...form.register("referralCode")}
            />
            <button
              type="button"
              onClick={checkReferralCode}
              disabled={referralStatus === "checking"}
              className="btn-ghost shrink-0 text-sm disabled:opacity-60"
              style={{ minHeight: "auto", padding: "12px 14px" }}
            >
              {referralStatus === "checking" ? "Cek..." : "Cek kode"}
            </button>
          </div>
          {referralStatus === "valid" && (
            <p className="mt-1 flex items-center gap-1 text-xs" style={{ color: "var(--success)" }}>
              <Check size={14} /> Kode referral valid.
            </p>
          )}
          {referralStatus === "invalid" && (
            <p className="mt-1 text-xs text-[var(--danger)]">Kode referral tidak valid.</p>
          )}
          {form.formState.errors.referralCode && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {form.formState.errors.referralCode.message}
            </p>
          )}
        </div>

        <p className="text-xs text-[var(--muted)]">
          Tanggal belajar akan dibagi setelah pembayaran.
        </p>

        {serverError && (
          <div className="rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--danger)", background: "var(--danger-bg)", color: "var(--danger)" }}>
            {serverError}
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--success)", background: "var(--success-bg)", color: "var(--success)" }}>
            {successMsg}
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? "Mengirim..." : "Daftar"}
        </button>
      </form>
    </div>
  );
}
