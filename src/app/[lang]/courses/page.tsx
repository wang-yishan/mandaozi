import type { Metadata, Viewport } from "next";
import { getTranslations } from "next-intl/server";
import { CourseCatalog } from "@/modules/class-catalog/CourseCatalog";
import { CoursesFooter } from "@/modules/class-catalog/CoursesFooter";
import { CoursesHero } from "@/modules/class-catalog/CoursesHero";
import { CoursesNavbar } from "@/modules/class-catalog/CoursesNavbar";
import { DEMO_COURSES } from "@/modules/class-catalog/data";
import "./courses.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "courses" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const base = "/courses";
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    alternates: {
      languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` },
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#f6f8fc",
};

export default async function CoursesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "courses" });
  const totalCount = DEMO_COURSES.length;

  return (
    <div className="courses-page app-theme" lang={lang}>
      <CoursesNavbar />
      <main>
        <CoursesHero />

        <section id="katalog" className="courses-catalog">
          <div className="courses-catalog-inner">
            <header className="catalog-header">
              <div>
                <span className="catalog-eyebrow">{t("catalogEyebrow")}</span>
                <h2>{t("catalogTitle")}</h2>
                <p>{t("catalogDesc")}</p>
              </div>
              <p className="catalog-count">
                {t("classesAvailable", { count: totalCount })}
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
