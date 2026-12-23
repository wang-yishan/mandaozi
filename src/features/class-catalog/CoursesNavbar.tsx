import { Menu, User } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "@/i18n/server";

export async function CoursesNavbar() {
  const t = await getTranslations("courses");
  const navItems = [
    { href: "/courses", label: t("navCatalog") },
    { href: "/kelas-mandarin", label: t("navIntensive") },
    { href: "#rekomendasi", label: t("navRecommendation") },
  ] as const;

  return (
    <header className="courses-navbar">
      <div className="courses-navbar-inner">
        <Link
          href="/courses"
          className="courses-brand"
          aria-label={t("brandAria")}
        >
          <BrandLogo
            size="sm"
            wordmarkClassName="text-[var(--course-ink)] tracking-[-0.5px] font-extrabold"
          />
        </Link>

        <nav className="courses-nav-desktop" aria-label={t("navMainAria")}>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} prefetch={false}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="courses-nav-actions">
          <Link
            href="/profile"
            prefetch={false}
            className="courses-profile"
            aria-label={t("profile")}
          >
            <User size={18} aria-hidden="true" />
            <span className="courses-profile-label">{t("profile")}</span>
          </Link>

          <details className="courses-mobile-menu">
            <summary aria-label={t("openMenu")}>
              <Menu size={19} aria-hidden="true" />
            </summary>
            <nav className="courses-nav-mobile" aria-label={t("navMobileAria")}>
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} prefetch={false}>
                  {item.label}
                </Link>
              ))}
              <Link href="/profile" prefetch={false}>
                {t("profile")}
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
