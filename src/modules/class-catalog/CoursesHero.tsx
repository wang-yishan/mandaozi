import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function CoursesHero() {
  const t = await getTranslations("courses");
  const trustPoints = [t("trustSmallClass"), t("trustLiveOnline"), t("trustInstructor")];

  return (
    <section className="courses-hero">
      <div className="courses-hero-copy">
        <span className="courses-eyebrow">{t("heroEyebrow")}</span>
        <h1>
          {t("heroTitleA")}<span>{t("heroTitleB")}</span>
        </h1>
        <p>{t("heroDesc")}</p>
        <div className="courses-hero-actions">
          <Link href="#katalog" className="courses-button-primary">
            {t("heroExplore")}
          </Link>
          <Link href="/kelas-mandarin" prefetch={false} className="courses-button-secondary">
            {t("heroSeeIntensive")}
          </Link>
        </div>
        <ul className="courses-trust" aria-label={t("heroTrustAria")}>
          {trustPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="courses-hero-art" aria-hidden="true">
        <div className="hero-art-card hero-art-main">
          <span className="hero-art-label">{t("heroArtLabel")}</span>
          <span className="hero-art-meta">{t("heroArtMeta")}</span>
          <span className="hero-art-hanzi" lang="zh">
            你好
          </span>
          <span className="hero-art-pinyin">{t("heroArtPinyin")}</span>
          <div className="hero-art-progress">
            <span />
          </div>
        </div>
        <div className="hero-art-card hero-art-secondary">
          <span>{t("trustLiveOnline")}</span>
          <strong>{t("heroArtSecondary")}</strong>
        </div>
        <div className="hero-art-pill">{t("heroArtPill")}</div>
      </div>
    </section>
  );
}
