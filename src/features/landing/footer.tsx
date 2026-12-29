import { Cloud, FooterScene, Lantern } from "@/components/theme";
import { Link } from "@/i18n/navigation";

function LogoMark({ className = "text-[30px]" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`hanzi-display relative inline-block shrink-0 font-black leading-none text-[var(--ink)] ${className}`}
    >
      你
      <span className="absolute -right-[0.16em] top-[0.06em] h-[0.11em] w-[0.44em] -rotate-[24deg] rounded-full bg-[var(--red)]" />
      <span className="absolute right-[0.03em] top-[0.30em] h-[0.09em] w-[0.09em] rounded-full bg-[var(--gold)]" />
    </span>
  );
}

type IconProps = { className?: string };
function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
function ThreadsIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017C1.5 8.417 2.35 5.563 3.995 3.512 5.845 1.208 8.598.027 12.179.003h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.781 3.631 2.695 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.793-1.202.067-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142l-.126-.742c-.277-1.676-1.13-2.272-2.728-2.272-.015 0-.03 0-.045.001-1.005.006-2.345.276-3.228 1.574l-1.688-1.147c1.183-1.74 3.103-2.697 5.401-2.71h.06c3.853.026 6.013 2.204 6.31 6.348.116.05.23.103.342.158 1.59.757 2.753 1.902 3.363 3.312.851 1.964.93 5.164-1.64 7.678-1.82 1.783-4.022 2.586-7.141 2.61h-.008ZM13.5 14.52c-.276 0-.558.01-.846.027-1.889.107-2.574.962-2.533 1.71.044.803.935 1.177 1.93 1.122 1.34-.075 2.856-.602 3.107-3.294a10.51 10.51 0 0 0-1.658-.565Z" />
    </svg>
  );
}
function TikTokIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.88.1V9.01a6.33 6.33 0 0 0-.88-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.02-.06z" />
    </svg>
  );
}
function FacebookIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

const SOCIALS = [
  {
    label: "Instagram Mandaozi",
    href: "https://www.instagram.com/mandaozi",
    icon: InstagramIcon,
  },
  {
    label: "Threads Mandaozi",
    href: "https://www.threads.net/@mandaozi",
    icon: ThreadsIcon,
  },
  {
    label: "TikTok Mandaozi",
    href: "https://www.tiktok.com/@mandaozi",
    icon: TikTokIcon,
  },
  {
    label: "Facebook Mandaozi",
    href: "https://www.facebook.com/mandaozi",
    icon: FacebookIcon,
  },
] as const;

const DIAMONDS = Array.from({ length: 64 }, (_, i) => i);

export function LandingFooter() {
  const cols: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: "Produk",
      links: [
        { label: "Playground", href: "#playground" },
        { label: "Lihat Kursus", href: "/courses" },
        { label: "Mandarin Class", href: "#kelas" },
      ],
    },
    {
      title: "Akun",
      links: [
        { label: "Masuk", href: "/login" },
        { label: "Daftar gratis", href: "/signup" },
        { label: "Kontak", href: "#faq" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Kebijakan Privasi", href: "/privacy" },
        { label: "Syarat & Ketentuan", href: "/terms-and-conditions" },
        { label: "Kebijakan Cookie", href: "/cookie-policy" },
      ],
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-[var(--bg)] md:min-h-[max(34vw,520px)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-[var(--bg)] via-[color-mix(in_srgb,var(--bg)_70%,transparent)] to-transparent"
      />
      <FooterScene background />
      <Cloud
        className="animate-ref-floaty pointer-events-none absolute right-[12%] top-16 hidden w-24 opacity-50 lg:block"
        style={{ animationDelay: "0.6s" }}
      />
      <div className="pointer-events-none absolute left-8 top-4 hidden min-[1400px]:block">
        <Lantern small />
      </div>
      <div className="pointer-events-none absolute right-8 top-4 hidden min-[1400px]:block">
        <Lantern small delay="1.2s" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[inherit] max-w-6xl flex-col justify-center px-3 py-10 sm:px-6 sm:py-12">
        <div className="relative overflow-hidden rounded-[28px] border border-[var(--line)]/70 bg-[color-mix(in_srgb,var(--surface)_52%,transparent)] px-5 py-8 shadow-[0_20px_60px_var(--shadow-tint)] backdrop-blur-xl sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[var(--gold)] via-[var(--red)] to-[var(--gold)]"
          />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="sm:col-span-2 lg:col-span-1">
              <a href="#atas" className="flex min-h-11 items-center gap-2.5">
                <LogoMark className="text-[32px]" />
                <span className="font-display text-2xl font-extrabold tracking-tight">
                  Mandaozi
                </span>
              </a>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
                Mandaozi adalah platform belajar Mandarin dengan aplikasi
                edukasi mandiri dan kelas online live via Zoom.
              </p>
              <p className="mt-3 font-bold">
                Belajar Mandarin, satu langkah setiap saat.
              </p>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">
                Ikuti kami
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] text-[var(--muted)] transition hover:-translate-y-0.5 hover:border-[var(--red)] hover:text-[var(--red)]"
                  >
                    <s.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {cols.map((col) => (
              <div key={col.title}>
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rotate-45 bg-[var(--red)]"
                  />
                  {col.title}
                </p>
                <ul className="mt-3 grid gap-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith("/") ? (
                        <Link
                          href={l.href}
                          className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--red)]"
                        >
                          {l.label}
                        </Link>
                      ) : (
                        <a
                          href={l.href}
                          className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--red)]"
                        >
                          {l.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            aria-hidden="true"
            className="my-8 flex items-center gap-2 overflow-hidden"
          >
            {DIAMONDS.map((i) => (
              <span
                key={i}
                className="relative h-2 w-2 shrink-0 rotate-45 border border-[var(--gold)]"
              >
                <span className="absolute inset-[2px] bg-[var(--gold)]" />
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2 text-xs font-semibold text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-bold tracking-[0.18em]">
              Learn <span className="text-[var(--red)]">·</span> Play{" "}
              <span className="text-[var(--red)]">·</span> Connect
            </span>
            <span>
              Dibuat supaya Mandarin jadi bagian harimu ·{" "}
              <span className="hanzi-display font-bold text-[var(--ink)]">
                慢慢来
              </span>
            </span>
          </div>
        </div>

        <p className="mx-auto mt-5 rounded-full bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-4 py-1.5 text-center text-xs font-semibold text-[var(--ink)] backdrop-blur-sm">
          &copy; 2026 Mandaozi. Powered by Mulasenta.
        </p>
      </div>
    </footer>
  );
}
