import {
  DEMO_COURSES,
  formatPrice,
  getEnrollmentHref,
  SUPPORT_URL,
} from "@mandaozi/business/class-catalog";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "@/i18n/server";

const recommended = DEMO_COURSES.filter(
  (course) => course.recommendationRank !== undefined,
)
  .sort(
    (a, b) =>
      (a.recommendationRank ?? Number.MAX_SAFE_INTEGER) -
      (b.recommendationRank ?? Number.MAX_SAFE_INTEGER),
  )
  .slice(0, 3);

export async function CoursesFooter() {
  const t = await getTranslations("courses");
  return (
    <footer className="courses-footer">
      <section className="courses-footer-recommendations" id="rekomendasi">
        <div className="courses-footer-inner">
          <div className="courses-footer-heading">
            <span>{t("footerRecommendEyebrow")}</span>
            <h2>{t("footerRecommendTitle")}</h2>
            <p>{t("footerRecommendDesc")}</p>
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
                  {t(("level_" + course.level) as any)}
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
            <BrandLogo
              size="sm"
              wordmarkClassName="text-[var(--course-ink)] tracking-[-0.5px] font-extrabold"
            />
            <p className="mt-2">{t("footerBrandDesc")}</p>
          </div>
          <div className="courses-footer-support-copy">
            <h3>{t("footerHelpTitle")}</h3>
            <p>{t("footerHelpDesc")}</p>
            <Link href={SUPPORT_URL} prefetch={false}>
              {t("footerContact")}
            </Link>
          </div>
          <nav aria-label="Footer">
            <Link href="/courses" prefetch={false}>
              {t("footerCatalog")}
            </Link>
            <Link href="/kelas-mandarin" prefetch={false}>
              {t("footerIntensive")}
            </Link>
            <Link href="/profile" prefetch={false}>
              {t("profile")}
            </Link>
          </nav>
        </div>
        <div className="courses-footer-inner courses-footer-copy">
          {t("footerCopyright")}
        </div>
      </section>
    </footer>
  );
}
