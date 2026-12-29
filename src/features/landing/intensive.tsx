import { ArrowRight, BookOpen, Check, Target, Users } from "lucide-react";
import { Cloud, Lantern } from "@/components/theme";
import { Link } from "@/i18n/navigation";
import { BENEFITS } from "./data";

const BENEFIT_ICONS = [BookOpen, Users, Target];
const BENEFIT_COLORS = ["var(--red)", "var(--gold-ink)", "var(--teal)"];

export function LandingIntensive() {
  return (
    <section id="kelas" className="relative px-4 py-14 sm:px-6 sm:py-20">
      <div
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border-2 border-[var(--line)] px-5 py-10 shadow-[0_24px_50px_var(--shadow-tint)] sm:px-10 sm:py-14"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in srgb, var(--red) 10%, var(--surface)), var(--surface) 55%, color-mix(in srgb, var(--gold) 14%, var(--surface)))",
        }}
      >
        <span
          className="hanzi-display pointer-events-none absolute -right-3 top-6 select-none text-[9rem] font-bold leading-none text-[var(--red)] opacity-[0.05]"
          aria-hidden="true"
        >
          课堂
        </span>
        <div className="pointer-events-none absolute right-8 top-0 hidden sm:block">
          <Lantern small />
        </div>
        <Cloud className="animate-ref-floaty pointer-events-none absolute bottom-6 right-[4%] hidden w-24 opacity-60 lg:block" />

        <div className="relative grid items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[var(--red)]">
              Belajar lebih intensif
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-[1.08]">
              Butuh arahan lebih terarah? Belajar lewat{" "}
              <span className="text-[var(--red)]">kursus</span>.
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-[var(--muted)]">
              Kalau belajar sendiri terasa mentok — nggak tahu harus mulai dari
              mana, nada masih ketuker, atau hanzi gampang lupa — di kelas
              intensif kamu didampingi instructor langkah demi langkah, jadi
              belajarnya jelas dan terarah.
            </p>
            <div className="mt-7 flex w-full max-w-md flex-col gap-3 min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white shadow-[0_14px_30px_var(--shadow-tint)] transition hover:-translate-y-0.5"
              >
                Lihat Kursus <ArrowRight size={18} />
              </Link>
              <Link
                href="/kelas-mandarin"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-7 py-3.5 font-extrabold transition hover:border-[var(--gold)]"
              >
                Daftar Kelas Intensif <ArrowRight size={18} />
              </Link>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
              {[
                "Didampingi instructor",
                "Mulai dari levelmu",
                "Boleh tanya-tanya dulu",
              ].map((r) => (
                <li key={r} className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--teal)] text-white">
                    <Check size={12} strokeWidth={3.5} />
                  </span>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3">
            {BENEFITS.map((b, i) => {
              const Icon = BENEFIT_ICONS[i] ?? BookOpen;
              return (
                <article
                  key={b.title}
                  className={`relative flex gap-4 overflow-hidden rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_14px_34px_var(--shadow-tint)] transition hover:-translate-y-1 ${i === 1 ? "sm:translate-x-4" : ""}`}
                >
                  <span
                    className="hanzi-display pointer-events-none absolute -right-1 -top-3 select-none text-6xl font-bold text-[var(--red)] opacity-[0.07]"
                    aria-hidden="true"
                  >
                    {b.hanzi}
                  </span>
                  <span
                    className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)]"
                    style={{ color: BENEFIT_COLORS[i] }}
                  >
                    <Icon size={23} />
                  </span>
                  <span className="min-w-0">
                    <h3 className="font-display text-lg font-extrabold leading-snug">
                      {b.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                      {b.text}
                    </p>
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
