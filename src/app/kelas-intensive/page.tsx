import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { listIntensiveWishlistEntriesAction } from "@/app/actions/intensive";
import { IntensiveRegistrationForm } from "@/features/intensive/components/IntensiveRegistrationForm";
import { IntensiveWishlistList } from "@/features/intensive/components/IntensiveWishlistList";
import "./kelas-intensive.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-dm-sans",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Daftar Kelas Intensive — Mandaozi",
  description:
    "Daftar kelas intensive Mandarin Mandaozi. Masuk wishlist, data tersimpan aman, tanggal belajar dibagikan setelah pembayaran.",
};

export const viewport = {
  themeColor: "#f7f8fc",
};

const HERO_POINTS = [
  "Belajar lebih fokus",
  "Pendampingan instructor",
  "Terstruktur",
];

const BENEFITS = [
  {
    icon: "◎",
    title: "Belajar lebih terarah",
    body: "Ikuti proses belajar dengan tujuan dan alur yang lebih jelas.",
  },
  {
    icon: "✧",
    title: "Fokus pada progres",
    body: "Bangun kebiasaan dan tingkatkan kemampuan secara bertahap.",
  },
  {
    icon: "⌘",
    title: "Didampingi instructor",
    body: "Dapatkan arahan selama mengikuti program pembelajaran.",
  },
];

export default function KelasIntensivePage(props: {
  searchParams: Promise<{ ref?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ ref }, wishlistEntries] = await Promise.all([
    searchParams,
    listIntensiveWishlistEntriesAction(),
  ]);
  const initialReferralCode = typeof ref === "string" ? ref : undefined;
  const currentYear = new Date().getFullYear();

  return (
    <div
      className={`kelas-intensive-page ${dmSans.variable} ${plusJakartaSans.variable}`}
    >
      <header className="topbar">
        <div className="wrap nav">
          <Link className="brand" href="/" aria-label="Mandaozi">
            <span className="brand-mark">文</span>
            <span>mandaozi</span>
          </Link>
          <div className="nav-note">
            <span className="secure" aria-hidden="true" />
            Pendaftaran resmi Mandaozi
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <div>
            <div className="eyebrow">
              <i aria-hidden="true" />
              Mandarin Intensive Program
            </div>
            <h1>
              Belajar Mandarin lebih <span>terarah.</span> Hasil lebih terasa.
            </h1>
            <p className="hero-copy">
              Mulai perjalanan Mandarin kamu dengan program intensive yang
              dirancang untuk membantu proses belajar lebih fokus, konsisten,
              dan terarah.
            </p>
            <div className="hero-points">
              {HERO_POINTS.map((point) => (
                <span key={point}>
                  <i className="check" aria-hidden="true">
                    ✓
                  </i>
                  {point}
                </span>
              ))}
            </div>
          </div>
          <div
            className="hero-art"
            role="img"
            aria-label="Ilustrasi belajar Mandarin"
          >
            <div className="float-tag tag-one">
              ✦ Your next learning journey
            </div>
            <div className="art-card">
              <div className="art-top">
                <span>MANDAOZI · DAILY PROGRESS</span>
                <span className="art-avatar" aria-hidden="true">
                  文
                </span>
              </div>
              <div className="hanzi" lang="zh">
                你好
              </div>
              <div className="pinyin">nǐ hǎo · hello</div>
              <div className="art-progress">
                <b />
              </div>
            </div>
            <div className="float-tag tag-two">
              ✓ Small steps, real progress
            </div>
          </div>
        </section>

        <section className="main-grid">
          <div className="panel form-panel">
            <IntensiveRegistrationForm
              initialReferralCode={initialReferralCode}
            />
          </div>

          <aside className="side">
            <div className="panel benefit-panel">
              <h3 className="side-title">Kenapa ikut kelas intensive?</h3>
              {BENEFITS.map((b) => (
                <div className="benefit" key={b.title}>
                  <div className="benefit-icon" aria-hidden="true">
                    {b.icon}
                  </div>
                  <div>
                    <strong>{b.title}</strong>
                    <p>{b.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <IntensiveWishlistList entries={wishlistEntries} />
          </aside>
        </section>
      </main>

      <footer>
        <div className="wrap footer-inner">
          <span>© {currentYear} Mandaozi. Learn Mandarin, step by step.</span>
          <span>Made for your next learning journey.</span>
        </div>
      </footer>
    </div>
  );
}
