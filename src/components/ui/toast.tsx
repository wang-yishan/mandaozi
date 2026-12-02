"use client";

import { type ToastVariant, useMadaraStore } from "@/store/madara-store";

const variantClass: Record<ToastVariant, string> = {
  default: "border-[var(--line,#e3e8f2)]",
  success: "border-[var(--success,var(--green,#16a34a))]",
  error: "border-[var(--danger,#dc2626)]",
  loading: "border-[var(--primary,#4f46e5)]",
};

export function Toast() {
  const toast = useMadaraStore((s) => s.toast);
  if (!toast) return null;
  return (
    <output
      aria-live="polite"
      className={`fixed right-4 top-[calc(var(--safe-area-inset-top)+14px)] z-[80] max-w-[min(92vw,24rem)] rounded-xl border bg-[var(--surface,var(--bg,#ffffff))] px-4 py-3 text-sm font-semibold text-[var(--ink,#182033)] shadow-lg ${variantClass[toast.variant]}`}
    >
      {toast.message}
    </output>
  );
}

type ToastPromiseMessages<T> = {
  loading: string;
  success: string | ((data: T) => string);
  error: string | ((err: unknown) => string);
};

function show(message: string, variant: ToastVariant = "default") {
  useMadaraStore.getState().showToast(message, variant);
}

export const toast = {
  show,
  success: (message: string) => show(message, "success"),
  error: (message: string) => show(message, "error"),
  loading: (message: string) => show(message, "loading"),
  dismiss: () => useMadaraStore.getState().clearToast(),
  promise: <T,>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
  ): Promise<T> => {
    useMadaraStore.getState().showToast(messages.loading, "loading");
    return promise.then(
      (data) => {
        const message =
          typeof messages.success === "function"
            ? messages.success(data)
            : messages.success;
        useMadaraStore.getState().showToast(message, "success");
        return data;
      },
      (err) => {
        const message =
          typeof messages.error === "function"
            ? messages.error(err)
            : messages.error;
        useMadaraStore.getState().showToast(message, "error");
        throw err;
      },
    );
  },
};
