import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { BrandLogo } from "@/components/shared/brand-logo";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Toast } from "@/components/ui/toast";
import { listUpcomingClassesForRegistration } from "@/db/repositories/classes.repo";
import { IntensiveRegistrationSection } from "@/features/intensive/components/IntensiveRegistrationSection";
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const base = "/kelas-mandarin";
  const title =
    lang === "en"
      ? "Intensive Mandarin Class Registration - Mandaozi"
      : "Daftar Kelas Intensive - Mandaozi";
  const description =
    lang === "en"
      ? "Register for Mandaozi Mandarin classes. Fill in your details, save your registration card, and our team will contact you via WhatsApp."
      : "Daftar kelas Mandarin Mandaozi. Isi data pendaftaran, simpan kartu pendaftaran, dan tim kami akan menghubungi lewat WhatsApp.";
  return {
    title,
    description,
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export const viewport = {
  themeColor: "#f7f8fc",
};

const HERO_POINTS = [
  "Belajar lebih fokus",
  "Pendampingan instructor",
  "Terstruktur",
];

export default function KelasMandarinPage(props: {
  searchParams: Promise<{ ref?: string; class?: string }>;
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
  searchParams: Promise<{ ref?: string; class?: string }>;
}) {
  const [{ ref, class: classId }, upcomingClasses] = await Promise.all([
    searchParams,
    listUpcomingClassesForRegistration(),
  ]);
  const initialReferralCode = typeof ref === "string" ? ref : undefined;
  const initialInterestedClassId =
    typeof classId === "string" && upcomingClasses.some((c) => c.id === classId)
      ? classId
      : undefined;
  const currentYear = new Date().getFullYear();

  return (
    <div
      className={`kelas-intensive-page ${dmSans.variable} ${plusJakartaSans.variable}`}
    >
      <div className="app-theme">
        <LandingNavbar />
      </div>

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
                <span className="inline-flex items-center gap-2">
                  <BrandLogo
                    size="xs"
                    wordmarkClassName="tracking-[0.12em] text-[11px]"
                  />
                  <span aria-hidden="true">· DAILY PROGRESS</span>
                </span>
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

        <IntensiveRegistrationSection
          initialReferralCode={initialReferralCode}
          initialInterestedClassId={initialInterestedClassId}
          upcomingClasses={upcomingClasses}
        />
      </main>

      <footer>
        <div className="wrap footer-inner">
          <span>© {currentYear} Mandaozi. Learn Mandarin, step by step.</span>
          <span>Made for your next learning journey.</span>
        </div>
      </footer>
      <Toast />
    </div>
  );
}
