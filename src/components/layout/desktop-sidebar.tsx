"use client";

import {
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Globe,
  GraduationCap,
  Layers3,
  LayoutDashboard,
  LayoutGrid,
  Map as MapIcon,
  MoreHorizontal,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { Suspense } from "react";
import {
  getSidebarParent,
  SIDEBAR_NAV,
  type SidebarNavItem,
} from "@/components/layout/sidebar-nav";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useTranslation } from "@/i18n/hooks";
import { Link, usePathname } from "@/i18n/navigation";
import { useLearnerStore } from "@/store/learner-store";

export const ADMIN_NAV_ITEM: SidebarNavItem = {
  id: "admin",
  label: "Admin Dashboard",
  icon: Shield,
  href: "/admin",
  children: [
    {
      id: "admin-dashboard",
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      id: "admin-worlds",
      label: "Worlds Management",
      href: "/admin/worlds",
      icon: Globe,
    },
    {
      id: "admin-online-class",
      label: "Online Class",
      href: "/admin/online-class",
      icon: GraduationCap,
      children: [
        {
          id: "admin-online-class-registrations",
          label: "Registrations",
          href: "/admin/online-class",
          icon: ClipboardList,
        },
        {
          id: "admin-class-batch",
          label: "Class & Batch Management",
          href: "/admin/online-class/classes",
          icon: Layers3,
        },
        {
          id: "admin-programs",
          label: "Programs",
          href: "/admin/online-class/programs",
          icon: GraduationCap,
        },
        {
          id: "admin-batches",
          label: "Batches",
          href: "/admin/online-class/batches",
          icon: CalendarClock,
        },
        {
          id: "admin-curriculum",
          label: "Curriculum",
          href: "/admin/online-class/curriculum",
          icon: BookOpen,
        },
      ],
    },
    {
      id: "admin-roadmaps-builder",
      label: "Roadmaps Builder",
      href: "/admin/roadmaps-builder",
      icon: MapIcon,
    },
    {
      id: "admin-dictionary",
      label: "Dictionary Management",
      href: "/admin/dictionary",
      icon: BookOpen,
    },
    {
      id: "admin-rbac",
      label: "Role Access (RBAC)",
      href: "/admin/rbac",
      icon: ShieldCheck,
    },
  ],
};

function DesktopSidebarInner({
  isAdmin = false,
  onOpenMore,
}: {
  isAdmin?: boolean;
  onOpenMore?: () => void;
}) {
  const t = useTranslation("nav");
  const pathname = usePathname();
  const collapsed = useLearnerStore((s) => s.sidebarCollapsed);
  const sidebarExpanded = useLearnerStore((s) => s.sidebarExpanded);
  const toggle = useLearnerStore((s) => s.toggleSidebar);
  const toggleGroup = useLearnerStore((s) => s.toggleSidebarGroup);
  const setGroupExpanded = useLearnerStore((s) => s.setSidebarGroupExpanded);
  const activeParent = getSidebarParent(pathname);
  const navItems = isAdmin ? [ADMIN_NAV_ITEM] : SIDEBAR_NAV;

  return (
    <aside
      aria-label={t("moreMenu")}
      className="hidden lg:flex flex-col sticky top-0 h-dvh border-r border-[var(--line)] bg-[var(--sidebar)] shrink-0 transition-[width] duration-200"
      style={{
        width: collapsed ? 72 : 260,
        paddingTop: "var(--safe-area-inset-top)",
      }}
    >
      <div className="h-[64px] px-3 flex items-center border-b border-[var(--line)] shrink-0">
        <Link
          href="/dashboard"
          onClick={() => setGroupExpanded("home", true)}
          className="flex min-h-[44px] w-full items-center overflow-hidden"
          title="Mandaozi"
        >
          <BrandLogo
            size="sm"
            showWordmark={!collapsed}
            imageClassName="w-[40px]"
            wordmarkClassName="tracking-[0.22em] text-[14px] whitespace-nowrap"
          />
        </Link>
      </div>

      <nav
        aria-label={t("menu")}
        className="flex-1 overflow-y-auto overscroll-contain px-2 py-3"
      >
        <div className="space-y-1">
          {isAdmin
            ? ADMIN_NAV_ITEM.children.map((child) => {
                const Icon = child.icon;
                const nested = child.children ?? [];
                const hasNested = nested.length > 0;
                const childActive =
                  pathname === child.href ||
                  (child.href !== "/admin" &&
                    pathname.startsWith(`${child.href}/`));
                const nestedActive = nested.some(
                  (n) =>
                    pathname === n.href ||
                    (n.href !== "/admin" && pathname.startsWith(`${n.href}/`)),
                );
                const active = childActive || nestedActive;
                const isExpanded = sidebarExpanded[child.id] ?? true;
                const showNested = !collapsed && hasNested && isExpanded;

                if (!hasNested) {
                  return (
                    <Link
                      key={child.id}
                      href={child.href}
                      title={t.has(child.id) ? t(child.id) : child.label}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left transition ${
                        active
                          ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                          : "text-[var(--ink)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      {Icon ? <Icon size={20} className="shrink-0" /> : null}
                      {!collapsed && (
                        <span className="font-semibold text-sm truncate">
                          {t.has(child.id) ? t(child.id) : child.label}
                        </span>
                      )}
                    </Link>
                  );
                }

                return (
                  <div key={child.id}>
                    <div
                      className={`flex items-center rounded-xl min-h-[44px] transition ${
                        active
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "text-[var(--ink)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      <Link
                        href={child.href}
                        title={t.has(child.id) ? t(child.id) : child.label}
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                          if (!collapsed) setGroupExpanded(child.id, true);
                        }}
                        className="flex-1 flex items-center gap-3 px-3 min-h-[44px] text-left min-w-0"
                      >
                        {Icon ? <Icon size={20} className="shrink-0" /> : null}
                        {!collapsed && (
                          <span className="font-semibold text-sm truncate">
                            {t.has(child.id) ? t(child.id) : child.label}
                          </span>
                        )}
                      </Link>
                      {!collapsed && (
                        <button
                          type="button"
                          aria-label={`${isExpanded ? t("collapse") : t("expand")} ${t.has(child.id) ? t(child.id) : child.label}`}
                          aria-expanded={isExpanded}
                          onClick={() => toggleGroup(child.id)}
                          className="w-9 h-9 mr-1 grid place-items-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <ChevronDown
                            size={16}
                            className="transition-transform"
                            style={{
                              transform: isExpanded ? "rotate(180deg)" : "none",
                            }}
                          />
                        </button>
                      )}
                    </div>

                    {showNested && (
                      <div className="mt-1 ml-4 pl-3 border-l border-[var(--line)] space-y-1">
                        {nested.map((sub) => {
                          const subActive =
                            pathname === sub.href ||
                            (sub.href !== "/admin" &&
                              pathname.startsWith(`${sub.href}/`));
                          const SubIcon = sub.icon;
                          return (
                            <Link
                              key={sub.id}
                              href={sub.href}
                              aria-current={subActive ? "page" : undefined}
                              className={`w-full flex items-center gap-2 min-h-[40px] px-3 rounded-lg text-left text-sm transition ${
                                subActive
                                  ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                                  : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {SubIcon ? (
                                <SubIcon size={16} className="shrink-0" />
                              ) : null}
                              <span className="truncate">
                                {t.has(sub.id) ? t(sub.id) : sub.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            : navItems.map((item) => {
                const Icon = item.icon;
                const isActiveParent = activeParent?.id === item.id;
                const hasChildren = item.children.length > 0;
                const isExpanded = sidebarExpanded[item.id] ?? true;
                const showChildren = !collapsed && hasChildren && isExpanded;

                return (
                  <div key={item.id}>
                    <div
                      className={`flex items-center rounded-xl min-h-[44px] transition ${
                        isActiveParent
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "text-[var(--ink)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      <Link
                        href={item.href}
                        title={t.has(item.id) ? t(item.id) : item.label}
                        aria-current={isActiveParent ? "page" : undefined}
                        onClick={() => {
                          if (!collapsed && hasChildren)
                            setGroupExpanded(item.id, true);
                        }}
                        className="flex-1 flex items-center gap-3 px-3 min-h-[44px] text-left min-w-0"
                      >
                        <Icon size={20} className="shrink-0" />
                        {!collapsed && (
                          <span className="font-semibold text-sm truncate">
                            {t.has(item.id) ? t(item.id) : item.label}
                          </span>
                        )}
                      </Link>
                      {!collapsed && hasChildren && (
                        <button
                          type="button"
                          aria-label={`${isExpanded ? t("collapse") : t("expand")} ${t.has(item.id) ? t(item.id) : item.label}`}
                          aria-expanded={isExpanded}
                          onClick={() => toggleGroup(item.id)}
                          className="w-9 h-9 mr-1 grid place-items-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <ChevronDown
                            size={16}
                            className="transition-transform"
                            style={{
                              transform: isExpanded ? "rotate(180deg)" : "none",
                            }}
                          />
                        </button>
                      )}
                    </div>

                    {showChildren && (
                      <div className="mt-1 ml-4 pl-3 border-l border-[var(--line)] space-y-1">
                        {item.children.map((child) => {
                          const active = pathname === child.href;
                          return (
                            <Link
                              key={child.id}
                              href={child.href}
                              aria-current={active ? "page" : undefined}
                              className={`w-full flex items-center min-h-[40px] px-3 rounded-lg text-left text-sm transition ${
                                active
                                  ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                                  : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                              }`}
                            >
                              <span className="truncate">
                                {t.has(child.id) ? t(child.id) : child.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--line)]">
          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenMore}
              title="Menu lainnya"
              className="w-full flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left transition text-[var(--ink)] hover:bg-[var(--bg)]"
            >
              <MoreHorizontal size={20} className="shrink-0" />
              {!collapsed && (
                <span className="font-semibold text-sm">Menu Lainnya</span>
              )}
            </button>
          ) : (
            <Link
              href="/features"
              title="All Features"
              aria-current={pathname === "/features" ? "page" : undefined}
              className={`w-full flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left transition ${
                pathname === "/features"
                  ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                  : "text-[var(--ink)] hover:bg-[var(--bg)]"
              }`}
            >
              <LayoutGrid size={20} className="shrink-0" />
              {!collapsed && (
                <span className="font-semibold text-sm">All Features</span>
              )}
            </Link>
          )}
        </div>
      </nav>

      <div className="p-2 border-t border-[var(--line)] shrink-0">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? t("expand") : t("collapse")}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="w-full flex items-center justify-center gap-2 min-h-[44px] rounded-xl hover:bg-[var(--bg)] text-[var(--muted)]"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!collapsed && (
            <span className="text-sm font-semibold">Collapse</span>
          )}
        </button>
      </div>
    </aside>
  );
}

export function DesktopSidebar(props: {
  isAdmin?: boolean;
  onOpenMore?: () => void;
}) {
  return (
    <Suspense fallback={null}>
      <DesktopSidebarInner {...props} />
    </Suspense>
  );
}
