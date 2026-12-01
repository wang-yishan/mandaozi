"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import {
  registerIntensiveAction,
  validateReferralCodeAction,
} from "@/app/actions/intensive";
import {
  type IntensiveRegistrationInput,
  intensiveRegistrationSchema,
  normalizeReferralCode,
} from "@/features/intensive/schemas";

type Props = {
  onRegistered?: () => void;
  initialReferralCode?: string;
};

type ReferralStatus = "idle" | "checking" | "valid" | "invalid" | "empty";

const REFERRAL_DEFAULT_HELPER = "Masukkan kode jika kamu memilikinya.";

export function IntensiveRegistrationForm({
  onRegistered,
  initialReferralCode,
}: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [referralStatus, setReferralStatus] = useState<ReferralStatus>("idle");
  const [referralHelper, setReferralHelper] = useState(REFERRAL_DEFAULT_HELPER);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  function notify(message: string) {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2800);
  }

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: run once on mount with initial referral code
  useEffect(() => {
    const code = form.getValues("referralCode");
    if (code && code.trim().length > 0) {
      void (async () => {
        setReferralStatus("checking");
        const res = await validateReferralCodeAction(code);
        if (res.valid) {
          setReferralStatus("valid");
          setReferralHelper("Kode referral valid.");
          form.clearErrors("referralCode");
        } else {
          setReferralStatus("invalid");
          setReferralHelper("Kode referral tidak valid.");
          form.setError("referralCode", {
            message: "Kode referral tidak valid.",
          });
        }
      })();
    }
    // only run once on mount
  }, []);

  async function checkReferralCode() {
    const raw = form.getValues("referralCode");
    const code = (raw ?? "").trim();
    if (!code) {
      setReferralStatus("empty");
      setReferralHelper("Masukkan kode referral terlebih dahulu.");
      form.clearErrors("referralCode");
      return true;
    }
    setReferralStatus("checking");
    setReferralHelper("Memeriksa kode referral...");
    const res = await validateReferralCodeAction(normalizeReferralCode(code));
    if (res.valid) {
      setReferralStatus("valid");
      setReferralHelper("Kode referral valid.");
      form.clearErrors("referralCode");
      return true;
    }
    setReferralStatus("invalid");
    setReferralHelper("Kode referral tidak valid.");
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
      setReferralHelper(REFERRAL_DEFAULT_HELPER);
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

    const msg = `Pendaftaran berhasil. Kamu masuk Batch ${res.batchNumber}.`;
    setSuccessMsg(msg);
    notify("Berhasil ditambahkan ke wishlist.");
    form.reset();
    setReferralStatus("idle");
    setReferralHelper(REFERRAL_DEFAULT_HELPER);
    onRegistered?.();
  }

  const referralError = form.formState.errors.referralCode?.message;

  return (
    <>
      <div className="panel-heading">
        <div>
          <h2>Amankan tempatmu</h2>
          <p className="sub">
            Isi data singkat berikut untuk masuk ke wishlist kelas.
          </p>
        </div>
        <span className="step">01 / 01</span>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="form-grid">
          {/* Nama lengkap */}
          <label className="field full">
            <span className="field-label">Nama lengkap</span>
            <span className="input-wrap">
              <span className="symbol" aria-hidden="true">
                ♙
              </span>
              <input
                className="with-symbol"
                type="text"
                placeholder="Masukkan nama lengkap"
                autoComplete="name"
                aria-invalid={Boolean(form.formState.errors.fullName)}
                {...form.register("fullName")}
              />
            </span>
            {form.formState.errors.fullName && (
              <p className="field-error">
                {form.formState.errors.fullName.message}
              </p>
            )}
          </label>

          {/* Usia */}
          <label className="field">
            <span className="field-label">Usia</span>
            <span className="input-wrap">
              <span className="symbol" aria-hidden="true">
                ◷
              </span>
              <input
                className="with-symbol"
                type="number"
                min={6}
                max={70}
                placeholder="Contoh: 18"
                aria-invalid={Boolean(form.formState.errors.age)}
                {...form.register("age")}
              />
            </span>
            {form.formState.errors.age && (
              <p className="field-error">{form.formState.errors.age.message}</p>
            )}
          </label>

          {/* No. HP / WhatsApp */}
          <label className="field">
            <span className="field-label">No. HP / WhatsApp</span>
            <span className="input-wrap">
              <span className="symbol" aria-hidden="true">
                ⌕
              </span>
              <input
                className="with-symbol"
                type="tel"
                placeholder="08xxxxxxxxxx"
                autoComplete="tel"
                aria-invalid={Boolean(form.formState.errors.phoneNumber)}
                {...form.register("phoneNumber")}
              />
            </span>
            {form.formState.errors.phoneNumber && (
              <p className="field-error">
                {form.formState.errors.phoneNumber.message}
              </p>
            )}
          </label>

          {/* Kode referral */}
          <div className="field full">
            <label className="field-label" htmlFor="referralCode">
              Kode referral <span className="optional">Opsional</span>
            </label>
            <div className="referral-row">
              <input
                id="referralCode"
                type="text"
                placeholder="Punya kode referral?"
                aria-invalid={
                  Boolean(referralError) || referralStatus === "invalid"
                }
                {...form.register("referralCode")}
              />
              <button
                className="btn-outline"
                type="button"
                onClick={checkReferralCode}
                disabled={referralStatus === "checking" || isSubmitting}
              >
                {referralStatus === "checking" ? "Cek..." : "Cek kode"}
              </button>
            </div>
            <p
              className={`helper${
                referralStatus === "invalid" || referralStatus === "empty"
                  ? " is-error"
                  : ""
              }${referralStatus === "valid" ? " is-success" : ""}`}
            >
              {referralStatus === "valid" ? (
                <Check
                  size={12}
                  style={{ display: "inline", verticalAlign: "-1px" }}
                />
              ) : null}
              {referralHelper}
            </p>
          </div>
        </div>

        <div className="notice">
          <span className="notice-icon" aria-hidden="true">
            ⓘ
          </span>
          <div>
            <b>Informasi pendaftaran</b>
            <br />
            Tanggal belajar dan informasi kelas akan dibagikan setelah proses
            pembayaran. Pendaftaran ini merupakan pencatatan minat awal.
          </div>
        </div>

        {serverError && (
          <div className="form-feedback is-error" role="alert">
            {serverError}
          </div>
        )}
        {successMsg && (
          <output className="form-feedback is-success">{successMsg}</output>
        )}

        <button className="submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Mengirim..." : "Daftar ke Wishlist"}
          <span aria-hidden="true">→</span>
        </button>
        <p className="privacy">
          Data kamu hanya digunakan untuk keperluan informasi pendaftaran kelas.
        </p>
      </form>

      <output
        className={`toast${toastVisible ? " show" : ""}`}
        aria-live="polite"
      >
        {toastMsg}
      </output>
    </>
  );
}
