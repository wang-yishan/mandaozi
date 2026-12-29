"use client";

import { Check, Mail, Send } from "lucide-react";
import { useState } from "react";

type Status = "idle" | "sending" | "done" | "error";

export function LandingNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const submit = async () => {
    if (status === "sending" || status === "done") return;
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("Masukkan alamat email dulu ya.");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "landing" }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        alreadySubscribed?: boolean;
      } | null;
      if (!res.ok || !data?.ok) {
        setStatus("error");
        setMessage(
          data?.error === "invalid_email"
            ? "Emailnya belum valid. Coba cek lagi ya."
            : "Ups, ada yang salah. Coba lagi ya.",
        );
        return;
      }
      setStatus("done");
      if (data.alreadySubscribed) {
        setMessage("Email ini sudah terdaftar. Terima kasih!");
      }
    } catch {
      setStatus("error");
      setMessage("Ups, ada yang salah. Coba lagi ya.");
    }
  };

  return (
    <div className="text-center">
      <span className="hanzi-display inline-block -rotate-2 rounded-2xl bg-[var(--gold)] px-4 py-1.5 font-bold text-[var(--gold-on)]">
        信箱
      </span>
      <h2 className="font-display mt-5 text-[clamp(1.9rem,6vw,2.8rem)] font-extrabold leading-tight">
        Dapat tips belajar Mandarin di{" "}
        <span className="text-[var(--red)]">inbox</span>-mu
      </h2>
      <p className="mx-auto mt-3 max-w-md text-[var(--muted)]">
        Berlangganan untuk update, tips belajar, dan konten Mandaozi terbaru.
        Tanpa spam.
      </p>
      {status === "done" ? (
        <div className="animate-ref-pop mx-auto mt-7 max-w-md rounded-[24px] border-2 border-[var(--teal)] bg-[var(--surface)] p-5">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--teal)] text-white">
            <Check size={24} />
          </span>
          <p className="mt-3 font-extrabold">Berhasil terdaftar! 🎉</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {message || (
              <>
                Tips Mandarin akan meluncur ke{" "}
                <strong className="text-[var(--ink)] [overflow-wrap:anywhere]">
                  {email.trim()}
                </strong>
                .
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail("");
              setStatus("idle");
              setMessage("");
            }}
            className="mt-4 text-sm font-extrabold text-[var(--red)] underline"
          >
            Gunakan email lain
          </button>
        </div>
      ) : (
        <div className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-3 focus-within:border-[var(--gold)]">
            <Mail size={17} className="shrink-0 text-[var(--muted)]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void submit();
              }}
              placeholder="Masukkan alamat email"
              aria-label="Alamat email"
              className="w-full min-w-0 bg-transparent text-sm font-semibold outline-none placeholder:text-[var(--muted)]"
            />
          </label>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={status === "sending"}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3 font-extrabold text-white shadow-[0_12px_28px_var(--shadow-tint)] transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            <Send size={16} />{" "}
            {status === "sending" ? "Mengirim…" : "Berlangganan"}
          </button>
        </div>
      )}
      {status === "error" && (
        <p className="mt-3 text-sm font-bold text-[var(--red)]">{message}</p>
      )}
      <p className="mt-4 text-xs font-semibold text-[var(--muted)]">
        Kami menghormati privasimu. Berhenti kapan saja.
      </p>
    </div>
  );
}
