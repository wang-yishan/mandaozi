import type { Metadata, Viewport } from "next";
import { CourseCatalog } from "@/modules/class-catalog/CourseCatalog";
import { CoursesFooter } from "@/modules/class-catalog/CoursesFooter";
import { CoursesHero } from "@/modules/class-catalog/CoursesHero";
import { CoursesNavbar } from "@/modules/class-catalog/CoursesNavbar";
import { DEMO_COURSES } from "@/modules/class-catalog/data";
import "./courses.css";

export const metadata: Metadata = {
  title: "Katalog Kelas Mandarin — Mandaozi",
  description:
    "Temukan kelas Mandarin yang tepat untukmu. Filter level, jenis kelas, metode belajar, dan harga.",
  openGraph: {
    title: "Katalog Kelas Mandarin — Mandaozi",
    description:
      "Temukan kelas Mandarin yang tepat untukmu. Filter level, jenis kelas, metode belajar, dan harga.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f8fc",
};

export default function CoursesPage() {
  const totalCount = DEMO_COURSES.length;

  return (
    <div className="courses-page app-theme" lang="id">
      <CoursesNavbar />
      <main>
        <CoursesHero />

        <section id="katalog" className="courses-catalog">
          <div className="courses-catalog-inner">
            <header className="catalog-header">
              <div>
                <span className="catalog-eyebrow">Katalog Kelas</span>
                <h2>Temukan kelasmu</h2>
                <p>
                  Cari kelas, filter berdasarkan kebutuhanmu, lalu urutkan
                  hasilnya.
                </p>
              </div>
              <p className="catalog-count">
                <strong>{totalCount}</strong> kelas tersedia
              </p>
            </header>

            <CourseCatalog courses={DEMO_COURSES} />
          </div>
        </section>
      </main>
      <CoursesFooter />
    </div>
  );
}
