import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { COURSE_LEVEL_LABELS, DEMO_COURSES, SUPPORT_URL } from "./data";
import { formatPrice, getEnrollmentHref } from "./filter";

const recommended = DEMO_COURSES.filter(
  (course) => course.recommendationRank !== undefined,
)
  .sort(
    (a, b) =>
      (a.recommendationRank ?? Number.MAX_SAFE_INTEGER) -
      (b.recommendationRank ?? Number.MAX_SAFE_INTEGER),
  )
  .slice(0, 3);

export function CoursesFooter() {
  return (
    <footer className="courses-footer">
      <section className="courses-footer-recommendations" id="rekomendasi">
        <div className="courses-footer-inner">
          <div className="courses-footer-heading">
            <span>Rekomendasi belajar</span>
            <h2>Belum yakin mulai dari mana?</h2>
            <p>Tiga pilihan yang cocok untuk pemula hingga lanjutan.</p>
          </div>
          <div className="recommendation-grid">
            {recommended.map((course) => (
              <Link
                key={course.id}
                href={getEnrollmentHref(course)}
                prefetch={false}
                className="recommendation-card"
              >
                <span className="recommendation-level">
                  {COURSE_LEVEL_LABELS[course.level]}
                </span>
                <strong>{course.name}</strong>
                <span className="recommendation-price">
                  {formatPrice(course.priceIdr)}
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="courses-footer-support">
        <div className="courses-footer-inner courses-footer-bottom">
          <div>
            <span className="courses-brand-mark" lang="zh" aria-hidden="true">
              文
            </span>
            <strong>mandaozi</strong>
            <p>Belajar Mandarin dengan kelas yang terstruktur.</p>
          </div>
          <div className="courses-footer-support-copy">
            <h3>Butuh bantuan memilih kelas?</h3>
            <p>Tim Mandaozi siap membantu saat pendaftaran.</p>
            <Link href={SUPPORT_URL} prefetch={false}>
              Hubungi tim Mandaozi
            </Link>
          </div>
          <nav aria-label="Footer">
            <Link href="/courses" prefetch={false}>
              Katalog
            </Link>
            <Link href="/kelas-intensive" prefetch={false}>
              Program Intensive
            </Link>
            <Link href="/profile" prefetch={false}>
              Profil
            </Link>
          </nav>
        </div>
        <div className="courses-footer-inner courses-footer-copy">
          © Mandaozi. Belajar Mandarin, langkah demi langkah.
        </div>
      </section>
    </footer>
  );
}
