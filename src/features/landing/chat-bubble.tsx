"use client";

import { MessageCircle, X } from "lucide-react";
import { useState } from "react";

const WHATSAPP_URL = "https://wa.me/6281234567890";

export function LandingChatBubble() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="animate-ref-pop mb-3 w-[min(20rem,calc(100vw-2rem))] rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow-tint)]">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--teal)]">
            Mandaozi
          </p>
          <p className="mt-2 font-bold leading-snug">
            Halo! 👋 Ada yang bisa kami bantu soal belajar Mandarin?
          </p>
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                document
                  .getElementById("playground")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-2xl bg-[var(--red)] px-4 py-2.5 text-center text-sm font-extrabold text-white"
            >
              Coba Playground
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                document
                  .getElementById("faq")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-2xl border-2 border-[var(--line)] px-4 py-2.5 text-center text-sm font-extrabold"
            >
              Tanya jawab dulu
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border-2 border-[var(--teal)] px-4 py-2.5 text-center text-sm font-extrabold text-[var(--teal)]"
            >
              Chat WhatsApp
            </a>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Tutup bantuan" : "Buka bantuan"}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--teal)] text-white shadow-[0_16px_36px_var(--shadow-tint)] transition hover:scale-105"
      >
        {open ? <X size={24} /> : <MessageCircle size={26} />}
      </button>
    </div>
  );
}
