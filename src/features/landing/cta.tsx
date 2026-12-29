import { ArrowRight } from "lucide-react";
import { Lantern } from "@/components/theme";
import { Link } from "@/i18n/navigation";
import { LandingStoreButtons } from "./store-buttons";

export function LandingCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[var(--red)] to-[var(--red-dark)] px-6 py-12 text-white shadow-[0_28px_60px_var(--shadow-tint)] sm:px-12 sm:py-16">
        <span
          className="hanzi-display pointer-events-none absolute -right-4 -top-8 select-none text-[10rem] font-bold leading-none opacity-15"
          aria-hidden="true"
        >
          开始
        </span>
        <span
          className="hanzi-display pointer-events-none absolute -left-2 bottom-0 select-none text-[7rem] font-bold leading-none opacity-10"
          aria-hidden="true"
        >
          加油
        </span>
        <div className="pointer-events-none absolute right-10 top-0 hidden sm:block">
          <Lantern small />
        </div>
        <div className="relative max-w-2xl">
          <h2 className="font-display text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-tight">
            Siap bikin Mandarin jadi bagian harimu?
          </h2>
          <p className="mt-4 leading-relaxed text-white/90">
            Mulai dari web sekarang, lalu lanjutkan perjalananmu di aplikasi
            saat sudah tersedia. Satu langkah kecil hari ini bisa jadi awal
            skill baru.
          </p>
          <div className="mt-7 flex w-full max-w-md flex-col gap-3 min-[560px]:w-auto min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-extrabold text-[var(--red-dark)] shadow-[0_12px_28px_rgba(0,0,0,.2)] transition hover:-translate-y-0.5"
            >
              Daftar Gratis <ArrowRight size={17} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border-2 border-white/50 px-6 py-3.5 font-extrabold transition hover:bg-white/10"
            >
              Sudah punya akun
            </Link>
          </div>
          <div className="mt-6">
            <LandingStoreButtons center={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
