import {
  ArrowRight,
  BookOpen,
  Check,
  Flame,
  GraduationCap,
  Headphones,
  Heart,
  Map as MapIcon,
  Play,
  Trophy,
  Users,
} from "lucide-react";
import { Cloud } from "@/components/theme";
import { Link } from "@/i18n/navigation";
import { COMMUNITY } from "./data";

const COMMUNITY_COLORS = [
  "var(--red)",
  "var(--teal)",
  "var(--gold)",
  "var(--red-dark)",
];

export function LandingCommunity() {
  return (
    <section
      id="komunitas"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface2)] px-4 py-1.5 text-sm font-extrabold text-[var(--gold-ink)]">
            <Users size={15} /> Komunitas
          </span>
          <h2 className="font-display mt-4 text-[clamp(1.9rem,5.5vw,2.9rem)] font-extrabold leading-tight">
            Belajar bareng itu{" "}
            <span className="text-[var(--red)]">lebih seru</span>
          </h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {COMMUNITY.map((c, i) => (
              <article
                key={c.title}
                className={`rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 ${i % 2 ? "sm:translate-y-3" : ""}`}
              >
                <span
                  className="hanzi-display flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white"
                  style={{ background: COMMUNITY_COLORS[i] }}
                >
                  {c.hanzi}
                </span>
                <h3 className="font-display mt-3 text-lg font-bold leading-snug">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  {c.text}
                </p>
              </article>
            ))}
          </div>
          <Link
            href="/community-preview"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--red)] px-6 py-3 font-extrabold text-[var(--red)] transition hover:bg-[var(--red)] hover:text-white sm:w-auto"
          >
            Jelajahi komunitas <ArrowRight size={17} />
          </Link>
        </div>

        <div className="relative">
          <Cloud className="animate-ref-floaty absolute -top-4 right-2 w-24" />
          <div className="relative mx-auto w-full max-w-[320px] rotate-2 rounded-[42px] border-[6px] border-[var(--ink)] bg-[var(--surface)] p-4 shadow-[0_30px_60px_var(--shadow-tint)]">
            <span className="mx-auto block h-1.5 w-16 rounded-full bg-[var(--line)]" />
            <p className="mt-4 text-sm font-bold text-[var(--muted)]">
              <span className="hanzi-display">你好</span>, siap belajar?
            </p>
            <p className="font-display text-2xl font-extrabold leading-tight">
              Target hari ini
              <br />
              tinggal sedikit lagi!
            </p>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--surface2)] p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--red)] text-white">
                <Flame size={20} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-extrabold">
                  7 day streak
                </span>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-[var(--bg2)]">
                  <span className="block h-full w-[68%] rounded-full bg-[var(--red)]" />
                </span>
              </span>
              <span className="text-sm font-extrabold text-[var(--red)]">
                68%
              </span>
            </div>
            {[
              {
                icon: GraduationCap,
                hanzi: "汉字",
                label: "Hanzi Foundation",
                done: true,
              },
              {
                icon: Headphones,
                hanzi: "拼音",
                label: "Pinyin & Tones",
                done: true,
              },
              {
                icon: BookOpen,
                hanzi: "词汇",
                label: "Vocabulary Practice",
                done: false,
              },
            ].map((r) => (
              <div
                key={r.label}
                className="mt-2.5 flex items-center gap-3 rounded-2xl border-2 border-[var(--line)] p-3"
              >
                <span className="hanzi-display text-base font-bold text-[var(--gold-ink)]">
                  {r.hanzi}
                </span>
                <span className="flex-1 text-sm font-extrabold">{r.label}</span>
                {r.done ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--teal)] text-white">
                    <Check size={14} />
                  </span>
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-on)]">
                    <Play size={12} fill="currentColor" />
                  </span>
                )}
              </div>
            ))}
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[var(--red)] px-4 py-3 text-white">
              <span className="flex items-center gap-2 text-sm font-extrabold">
                <Trophy size={17} /> Pencapaian baru
              </span>
              <span className="hanzi-display font-bold">太棒了</span>
            </div>
          </div>
          <span className="animate-ref-floaty absolute -left-1 top-24 hidden -rotate-6 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold shadow-[0_12px_28px_var(--shadow-tint)] sm:flex">
            <Heart
              size={14}
              className="text-[var(--red)]"
              fill="currentColor"
            />{" "}
            <span className="hanzi-display">朋友</span> péngyou
          </span>
          <span
            className="animate-ref-floaty absolute -right-1 bottom-16 hidden rotate-3 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold shadow-[0_12px_28px_var(--shadow-tint)] sm:flex"
            style={{ animationDelay: "1.2s" }}
          >
            <MapIcon size={14} className="text-[var(--teal)]" /> Belajar di mana
            saja
          </span>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-3xl text-center">
        <h3 className="font-display text-[clamp(1.6rem,5vw,2.4rem)] font-extrabold">
          Learn Anywhere
        </h3>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          Pengalaman mobile-first yang nyaman di layar kecil maupun desktop —
          satu tempat untuk belajar, berlatih, dan memantau progres, di mana pun
          kamu berada.
        </p>
      </div>
    </section>
  );
}
