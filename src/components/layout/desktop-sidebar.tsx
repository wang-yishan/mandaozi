"use client";

import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  GraduationCap,
  LayoutGrid,
  Map as MapIcon,
  MoreHorizontal,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getSidebarParent,
  SIDEBAR_NAV,
  type SidebarNavItem,
} from "@/components/layout/sidebar-nav";
import { useMadaraStore } from "@/store/madara-store";

export const ADMIN_NAV_ITEM: SidebarNavItem = {
  id: "admin",
  label: "Admin Dashboard",
  icon: Shield,
  href: "/admin",
  children: [
    { id: "admin-dashboard", label: "Dashboard", href: "/admin" },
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
  ],
};

export function DesktopSidebar({
  isAdmin = false,
  onOpenMore,
}: {
  isAdmin?: boolean;
  onOpenMore?: () => void;
}) {
  const pathname = usePathname();
  const collapsed = useMadaraStore((s) => s.sidebarCollapsed);
  const sidebarExpanded = useMadaraStore((s) => s.sidebarExpanded);
  const toggle = useMadaraStore((s) => s.toggleSidebar);
  const toggleGroup = useMadaraStore((s) => s.toggleSidebarGroup);
  const setGroupExpanded = useMadaraStore((s) => s.setSidebarGroupExpanded);
  const activeParent = getSidebarParent(pathname);
  const navItems = isAdmin ? [ADMIN_NAV_ITEM] : SIDEBAR_NAV;
  const isAdminActive = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <aside
      aria-label="Desktop sidebar"
      className="hidden lg:flex flex-col sticky top-0 h-dvh border-r border-[var(--line)] bg-[var(--sidebar)] shrink-0 transition-[width] duration-200"
      style={{
        width: collapsed ? 72 : 260,
        paddingTop: "var(--safe-area-inset-top)",
      }}
    >
      <div className="h-[64px] px-3 flex items-center border-b border-[var(--line)] shrink-0">
        <Link
          href="/home"
          onClick={() => setGroupExpanded("home", true)}
          className="flex items-center gap-2 min-h-[44px] w-full overflow-hidden"
          title="Mandaozi"
        >
          <span className="hanzi text-[28px] font-black leading-none shrink-0 w-[40px] text-center">
            你
          </span>
          {!collapsed && (
            <span className="font-extrabold tracking-[0.22em] text-[14px] whitespace-nowrap">
              Mandaozi
            </span>
          )}
        </Link>
      </div>

      <nav
        aria-label="Sidebar navigation"
        className="flex-1 overflow-y-auto overscroll-contain px-2 py-3"
      >
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActiveParent =
              item.id === "admin"
                ? isAdminActive
                : activeParent?.id === item.id;
            const isExpanded = sidebarExpanded[item.id] ?? true;
            const showChildren = !collapsed && isExpanded;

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
                    title={item.label}
                    aria-current={isActiveParent ? "page" : undefined}
                    onClick={() => {
                      if (!collapsed) setGroupExpanded(item.id, true);
                    }}
                    className="flex-1 flex items-center gap-3 px-3 min-h-[44px] text-left min-w-0"
                  >
                    <Icon size={20} className="shrink-0" />
                    {!collapsed && (
                      <span className="font-semibold text-sm truncate">
                        {item.label}
                      </span>
                    )}
                  </Link>
                  {!collapsed && (
                    <button
                      type="button"
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`}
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
                          <span className="truncate">{child.label}</span>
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
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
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
