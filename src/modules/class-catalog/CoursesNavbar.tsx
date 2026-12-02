import { Menu, User } from "lucide-react";
import Link from "next/link";

const NAV_ITEMS = [
  { href: "/courses", label: "Katalog" },
  { href: "/kelas-intensive", label: "Program Intensive" },
  { href: "#rekomendasi", label: "Rekomendasi" },
] as const;

export function CoursesNavbar() {
  return (
    <header className="courses-navbar">
      <div className="courses-navbar-inner">
        <Link
          href="/courses"
          className="courses-brand"
          aria-label="Mandaozi Kelas"
        >
          <span className="courses-brand-mark" lang="zh" aria-hidden="true">
            文
          </span>
          <span>mandaozi</span>
        </Link>

        <nav className="courses-nav-desktop" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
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
            aria-label="Profil"
          >
            <User size={18} aria-hidden="true" />
            <span className="courses-profile-label">Profil</span>
          </Link>

          <details className="courses-mobile-menu">
            <summary aria-label="Buka menu navigasi">
              <Menu size={19} aria-hidden="true" />
            </summary>
            <nav className="courses-nav-mobile" aria-label="Navigasi seluler">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} prefetch={false}>
                  {item.label}
                </Link>
              ))}
              <Link href="/profile" prefetch={false}>
                Profil
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
