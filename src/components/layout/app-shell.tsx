"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronDown,
  Dumbbell,
  Flame,
  Globe,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  MoreHorizontal,
  Settings,
  SlidersHorizontal,
  Sun,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import {
  Suspense,
  type TouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ADMIN_MOBILE_NAV_LIMIT,
  AdminMobileNav,
} from "@/components/layout/admin-mobile-nav";
import { SaveFeedbackBinder } from "@/components/layout/binders";
import {
  ADMIN_NAV_ITEM,
  DesktopSidebar,
} from "@/components/layout/desktop-sidebar";
import { getSidebarParent, SIDEBAR_NAV } from "@/components/layout/sidebar-nav";
import { useBottomNavVisibility } from "@/components/layout/use-bottom-nav-visibility";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserStateSync } from "@/components/shared/user-state-sync";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FullScreenLoading } from "@/components/ui/full-screen-loading";
import { SaveIndicator } from "@/components/ui/save-indicator";
import { Toast, toast } from "@/components/ui/toast";
import { authClient } from "@/features/auth/client/auth-client";
import {
  clearAppSession,
  useAppSession,
} from "@/features/auth/client/session-query";
import { EnrollmentModal } from "@/features/enrollment/components/intensive-gate";
import { HomeRightSection } from "@/features/home";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";
import { LocaleSync } from "@/i18n/components/LocaleSync";
import { useTranslation } from "@/i18n/hooks";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useLearnerStore } from "@/store/learner-store";
import { THEMES } from "@/themes";
import { useAppTheme } from "@/themes/use-app-theme";

const MOBILE_NAV = [
  { href: "/dashboard", labelKey: "dashboard", icon: Home, parent: "home" },
  {
    href: "/dashboard/practice",
    labelKey: "practice",
    icon: Dumbbell,
    parent: "practice",
  },
  { href: "/dashboard/world", labelKey: "world", icon: Globe, parent: "world" },
  {
    href: "/dashboard/dictionary/all",
    labelKey: "dictionary",
    icon: BookOpen,
    parent: "dictionary",
  },
] as const;

function OnboardingGuardInner({
  children,
  bypass = false,
}: {
  children: React.ReactNode;
  bypass?: boolean;
}) {
  const onboardingDone = useLearnerStore((s) => s.onboardingDone);
  const pathname = usePathname();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(() =>
    useLearnerStore.persist.hasHydrated(),
  );

  useEffect(() => {
    const unsubFinish = useLearnerStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    setHydrated(useLearnerStore.persist.hasHydrated());
    return () => {
      unsubFinish();
    };
  }, []);

  useEffect(() => {
    if (bypass || !hydrated) return;
    const onOnboarding = pathname === "/onboarding";
    if (!onboardingDone && !onOnboarding) {
      router.replace("/onboarding");
    } else if (onboardingDone && onOnboarding) {
      router.replace("/dashboard");
    }
  }, [bypass, hydrated, onboardingDone, pathname, router]);

  const onOnboarding = pathname === "/onboarding";
  if (bypass) return <>{children}</>;
  if (!hydrated) return <div className="min-h-[100dvh] bg-[#FAF8F2]" />;
  if (!onboardingDone && !onOnboarding)
    return <div className="min-h-[100dvh] bg-[#FAF8F2]" />;
  if (onboardingDone && onOnboarding)
    return <div className="min-h-[100dvh] bg-[#FAF8F2]" />;
  return <>{children}</>;
}

function OnboardingGuard(props: {
  children: React.ReactNode;
  bypass?: boolean;
}) {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#FAF8F2]" />}>
      <OnboardingGuardInner {...props} />
    </Suspense>
  );
}

function AppShellInner({
  children,
  isAdmin = false,
}: {
  children: React.ReactNode;
  isAdmin?: boolean;
}) {
  const t = useTranslation("nav");
  const tc = useTranslation("common");
  const pathname = usePathname();
  const router = useRouter();
  const sidebarExpanded = useLearnerStore((s) => s.sidebarExpanded);
  const toggleSidebarGroup = useLearnerStore((s) => s.toggleSidebarGroup);
  const setSidebarGroupExpanded = useLearnerStore(
    (s) => s.setSidebarGroupExpanded,
  );
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreDragY, setMoreDragY] = useState(0);
  const moreDraggingRef = useRef(false);
  const moreStartYRef = useRef(0);
  const { theme: activeTheme, setTheme, mounted: themeMounted } = useAppTheme();
  const queryClient = useQueryClient();
  const { data: session } = useAppSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isBottomNavVisible = useBottomNavVisibility();
  const showBottomNav = isBottomNavVisible || moreOpen;

  const handleSignOut = useCallback(async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      // Real logout: revoke the server session + clear the session cookie.
      // Only clear the client cache when logout actually succeeded.
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(t("signOutError"));
        return;
      }

      clearAppSession(queryClient);
      try {
        localStorage.removeItem("mandaozi-learner-v1");
        localStorage.removeItem("mandaozi-phonics-v1");
      } catch {
        // ignore storage errors
      }
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }, [queryClient, router, isSigningOut, t]);

  const activeParent = getSidebarParent(pathname);
  const mobileNav = MOBILE_NAV;
  const mobileNavIds = new Set<string>(mobileNav.map((item) => item.parent));
  const overflowNavItems = isAdmin
    ? SIDEBAR_NAV
    : SIDEBAR_NAV.filter((item) => !mobileNavIds.has(item.id));
  const adminOverflowItems = isAdmin
    ? ADMIN_NAV_ITEM.children.slice(ADMIN_MOBILE_NAV_LIMIT)
    : [];
  const moreActive =
    pathname === "/features" ||
    pathname.startsWith("/features/") ||
    overflowNavItems.some((item) => item.id === activeParent?.id) ||
    adminOverflowItems.some((child) => {
      const nested = child.children ?? [];
      return (
        pathname === child.href ||
        (child.href !== "/admin" && pathname.startsWith(`${child.href}/`)) ||
        nested.some(
          (n) =>
            pathname === n.href ||
            (n.href !== "/admin" && pathname.startsWith(`${n.href}/`)),
        )
      );
    });
  const onOnboarding = pathname === "/onboarding";

  useEffect(() => {
    if (!moreOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (pathname) setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) {
      setMoreDragY(0);
    }
  }, [moreOpen]);

  const handleMoreTouchStart = useCallback((e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    moreDraggingRef.current = true;
    moreStartYRef.current = t.clientY;
  }, []);

  const handleMoreTouchMove = useCallback((e: TouchEvent) => {
    if (!moreDraggingRef.current) return;
    const t = e.touches[0];
    if (!t) return;
    const delta = Math.max(0, t.clientY - moreStartYRef.current);
    setMoreDragY(delta);
  }, []);

  const closeMore = useCallback(() => {
    setMoreOpen(false);
  }, []);

  const handleMoreTouchEnd = useCallback(() => {
    if (!moreDraggingRef.current) return;
    moreDraggingRef.current = false;
    setMoreDragY((current) => {
      if (current > 120) {
        closeMore();
        return 0;
      }
      return 0;
    });
  }, [closeMore]);

  return (
    <OnboardingGuard bypass={isAdmin}>
      {!isAdmin ? <UserStateSync /> : null}
      <LocaleSync />
      {onOnboarding ? (
        children
      ) : (
        <div className="app-theme min-h-[100dvh] overflow-x-clip bg-[var(--bg)]">
          {isSigningOut ? <FullScreenLoading label={tc("signingOut")} /> : null}
          <SaveFeedbackBinder />
          <Toast />
          <EnrollmentModal />

          <div className="lg:flex min-h-[100dvh]">
            <DesktopSidebar
              isAdmin={isAdmin}
              onOpenMore={() => setMoreOpen(true)}
            />

            <div className="flex-1 min-w-0 flex flex-col">
              <header
                className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--nav)] backdrop-blur"
                style={{ paddingTop: "var(--safe-area-inset-top)" }}
              >
                <div className="max-w-[1280px] mx-auto px-4 h-[64px] flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMoreOpen(true)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                    aria-label={t("menu")}
                    aria-haspopup="dialog"
                    aria-expanded={moreOpen}
                  >
                    <Menu size={20} />
                  </button>
                  <Link
                    href="/dashboard"
                    className="flex min-h-[44px] items-center"
                  >
                    <BrandLogo
                      size="sm"
                      priority
                      wordmarkClassName="tracking-[0.22em] text-[15px] hidden sm:block"
                    />
                  </Link>
                  <div className="flex-1" />
                  <SaveIndicator />
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label={t("openProfileMenu")}
                      className="rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      <Avatar className="size-9 border border-[var(--line)]">
                        <AvatarImage
                          src={
                            session?.user?.image ||
                            "https://github.com/shadcn.png"
                          }
                          alt={t("profilePhoto")}
                        />
                        <AvatarFallback>
                          {(session?.user?.name || "CN")
                            .slice(0, 2)
                            .toUpperCase()}
                        </AvatarFallback>
                        <AvatarBadge className="bg-green-600 dark:bg-green-800" />
                      </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="min-w-[240px]">
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-black">
                            {session?.user?.name || "Mandaozi"}
                          </div>
                          <div className="truncate text-xs text-[var(--muted)]">
                            {session?.user?.email || t("notSignedIn")}
                          </div>
                        </div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuLinkItem
                        render={<Link href="/profile/overview" />}
                      >
                        <UserRound size={16} className="text-[var(--muted)]" />
                        {t("profileOverview")}
                      </DropdownMenuLinkItem>
                      <DropdownMenuLinkItem
                        render={<Link href="/profile/achievements" />}
                      >
                        <Trophy size={16} className="text-[var(--muted)]" />
                        {t("profileAchievements")}
                      </DropdownMenuLinkItem>
                      <DropdownMenuLinkItem
                        render={<Link href="/profile/preferences" />}
                      >
                        <SlidersHorizontal
                          size={16}
                          className="text-[var(--muted)]"
                        />
                        {t("profilePreferences")}
                      </DropdownMenuLinkItem>
                      <DropdownMenuLinkItem
                        render={<Link href="/profile/account" />}
                      >
                        <Settings size={16} className="text-[var(--muted)]" />
                        {t("profileAccount")}
                      </DropdownMenuLinkItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={handleSignOut}
                        className="text-red-600 focus:text-red-600 dark:text-red-400"
                      >
                        <LogOut size={16} />
                        {t("signOut")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </header>

              <main
                className={`flex-1 w-full min-w-0 max-w-full overflow-x-clip mx-auto px-4 py-5 pb-[96px] lg:pb-8 ${
                  pathname === "/dashboard"
                    ? "max-w-[1440px]"
                    : "max-w-[1280px]"
                }`}
              >
                <div className="flex gap-4">
                  <div className="flex-1 min-w-0">{children}</div>
                  {pathname !== "/dashboard" &&
                    !pathname.startsWith("/admin") && (
                      <aside className="w-[320px] hidden xl:block">
                        <HomeRightSection />
                      </aside>
                    )}
                </div>
              </main>
            </div>
          </div>

          {moreOpen && (
            // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop closes on click; Escape handled globally
            <div
              className="fixed inset-0 z-[50] flex items-end justify-center bg-black/35 lg:items-center"
              role="dialog"
              aria-modal="true"
              aria-label={t("moreMenu")}
              onClick={closeMore}
            >
              {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: stops backdrop click propagation */}
              <div
                className="w-full max-h-[94dvh] bg-[var(--surface)] rounded-t-3xl border-t border-x border-[var(--line)] flex flex-col overflow-hidden lg:max-w-[560px] lg:rounded-3xl lg:border lg:max-h-[90dvh]"
                style={{
                  paddingBottom: "var(--safe-area-inset-bottom)",
                  transform:
                    moreDragY > 0 ? `translateY(${moreDragY}px)` : undefined,
                  transition: moreDraggingRef.current
                    ? "none"
                    : "transform 180ms ease-out",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className="flex w-full justify-center pt-3 pb-1 shrink-0 touch-none"
                  onTouchStart={handleMoreTouchStart}
                  onTouchMove={handleMoreTouchMove}
                  onTouchEnd={handleMoreTouchEnd}
                  onTouchCancel={handleMoreTouchEnd}
                  aria-hidden
                >
                  <div className="h-1.5 w-12 rounded-full bg-[var(--line)]" />
                </div>

                <div className="flex items-center justify-between px-4 pb-3 border-b border-[var(--line)] shrink-0">
                  <div>
                    <div className="font-black text-lg">{t("menu")}</div>
                    <div className="text-xs text-[var(--muted)]">
                      {t("moreNav")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeMore}
                    className="w-11 h-11 grid place-items-center rounded-full bg-[var(--bg)] text-[var(--ink)]"
                    aria-label={t("closeMenu")}
                  >
                    <X size={20} />
                  </button>
                </div>

                <nav
                  aria-label="More navigation"
                  className="flex-1 overflow-y-auto overscroll-contain px-3 py-3"
                >
                  <div className="space-y-1">
                    {adminOverflowItems.length > 0 && (
                      <div className="mb-3 pb-3 border-b border-[var(--line)] space-y-1">
                        <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                          {t("admin")}
                        </p>
                        {adminOverflowItems.map((child) => {
                          const nested = child.children ?? [];
                          const hasNested = nested.length > 0;
                          const childActive =
                            pathname === child.href ||
                            (child.href !== "/admin" &&
                              pathname.startsWith(`${child.href}/`));
                          const nestedActive = nested.some(
                            (n) =>
                              pathname === n.href ||
                              (n.href !== "/admin" &&
                                pathname.startsWith(`${n.href}/`)),
                          );
                          const active = childActive || nestedActive;
                          const Icon = child.icon;
                          const isExpanded = sidebarExpanded[child.id] ?? true;

                          if (!hasNested) {
                            return (
                              <Link
                                key={child.id}
                                href={child.href}
                                aria-current={active ? "page" : undefined}
                                onClick={closeMore}
                                className={`w-full flex items-center gap-3 min-h-[44px] px-3 rounded-xl text-left text-sm transition ${
                                  active
                                    ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                                    : "text-[var(--ink)] hover:bg-[var(--bg)]"
                                }`}
                              >
                                {Icon ? (
                                  <Icon size={18} className="shrink-0" />
                                ) : null}
                                <span className="truncate">
                                  {t.has(child.id) ? t(child.id) : child.label}
                                </span>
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
                                  aria-current={active ? "page" : undefined}
                                  onClick={() => {
                                    setSidebarGroupExpanded(child.id, true);
                                    closeMore();
                                  }}
                                  className="flex-1 flex items-center gap-3 px-3 min-h-[44px] text-left min-w-0"
                                >
                                  {Icon ? (
                                    <Icon size={18} className="shrink-0" />
                                  ) : null}
                                  <span className="truncate text-sm font-semibold">
                                    {t.has(child.id)
                                      ? t(child.id)
                                      : child.label}
                                  </span>
                                </Link>
                                <button
                                  type="button"
                                  aria-label={`${isExpanded ? t("collapse") : t("expand")} ${t.has(child.id) ? t(child.id) : child.label}`}
                                  aria-expanded={isExpanded}
                                  onClick={() => toggleSidebarGroup(child.id)}
                                  className="w-9 h-9 mr-1 grid place-items-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                  <ChevronDown
                                    size={16}
                                    className="transition-transform"
                                    style={{
                                      transform: isExpanded
                                        ? "rotate(180deg)"
                                        : "none",
                                    }}
                                  />
                                </button>
                              </div>
                              {isExpanded && (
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
                                        aria-current={
                                          subActive ? "page" : undefined
                                        }
                                        onClick={closeMore}
                                        className={`w-full flex items-center gap-2 min-h-[40px] px-3 rounded-lg text-left text-sm transition ${
                                          subActive
                                            ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                                            : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                                        }`}
                                      >
                                        {SubIcon ? (
                                          <SubIcon
                                            size={16}
                                            className="shrink-0"
                                          />
                                        ) : null}
                                        <span className="truncate">
                                          {t.has(sub.id)
                                            ? t(sub.id)
                                            : sub.label}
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
                    )}
                    {overflowNavItems.length > 0 && (
                      <div className="grid grid-cols-1 gap-2">
                        {overflowNavItems.map((item) => {
                          const Icon = item.icon;
                          const isActiveParent = activeParent?.id === item.id;

                          return (
                            <Link
                              key={item.id}
                              href={item.href}
                              aria-current={isActiveParent ? "page" : undefined}
                              onClick={() => {
                                if (item.children.length > 0) {
                                  setSidebarGroupExpanded(item.id, true);
                                }
                                closeMore();
                              }}
                              className={`flex items-center gap-3 rounded-2xl border px-3 py-3 min-h-[56px] text-left transition ${
                                isActiveParent
                                  ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                                  : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface)]"
                              }`}
                            >
                              <span
                                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                                  isActiveParent
                                    ? "bg-[var(--surface)] text-[var(--primary)]"
                                    : "bg-[var(--surface)] text-[var(--muted)]"
                                }`}
                              >
                                <Icon size={20} />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                  {t.has(item.id) ? t(item.id) : item.label}
                                </span>
                                {item.children.length > 0 && (
                                  <span
                                    className={`block truncate text-[11px] ${
                                      isActiveParent
                                        ? "text-[var(--primary)]/80"
                                        : "text-[var(--muted)]"
                                    }`}
                                  >
                                    {item.children.length}+
                                  </span>
                                )}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-[var(--line)]">
                    <Link
                      href="/features"
                      aria-current={
                        pathname === "/features" ? "page" : undefined
                      }
                      onClick={closeMore}
                      className={`w-full flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left transition ${
                        pathname === "/features"
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "text-[var(--ink)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      <LayoutGrid size={20} className="shrink-0" />
                      <span className="font-semibold text-sm">
                        {t("allFeatures")}
                      </span>
                    </Link>
                  </div>

                  <div className="mt-4 border-t border-[var(--line)] pt-3 space-y-3">
                    <div className="px-3">
                      <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                        {t("themeMode")}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {THEMES.map((item) => {
                          const Icon =
                            item.id === "dark"
                              ? Moon
                              : item.id === "vermilion"
                                ? Flame
                                : Sun;
                          const active =
                            themeMounted && activeTheme === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={item.label}
                              aria-pressed={active}
                              title={item.label}
                              onClick={() => setTheme(item.id)}
                              className={`h-10 w-10 rounded-full grid place-items-center border transition-colors ${
                                active
                                  ? "bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/30"
                                  : "text-[var(--muted)] border-[var(--line)] hover:text-[var(--ink)]"
                              }`}
                            >
                              <Icon size={16} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="px-3 flex items-center justify-between gap-3">
                      <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                        Language
                      </div>
                      <LanguageSwitcher />
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[var(--line)] pt-3 space-y-1">
                    <Link
                      href="/profile/overview"
                      onClick={closeMore}
                      className="w-full flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left text-sm text-[var(--ink)] hover:bg-[var(--bg)] transition"
                    >
                      <UserRound
                        size={18}
                        className="shrink-0 text-[var(--muted)]"
                      />
                      <span className="font-semibold">
                        {t("profileOverview")}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        closeMore();
                        void handleSignOut();
                      }}
                      className="w-full flex items-center gap-3 rounded-xl min-h-[44px] px-3 text-left text-sm text-red-600 hover:bg-[var(--bg)] transition dark:text-red-400"
                    >
                      <LogOut size={18} className="shrink-0" />
                      <span className="font-semibold">{t("signOut")}</span>
                    </button>
                  </div>
                </nav>
              </div>
            </div>
          )}

          {isAdmin ? (
            <AdminMobileNav
              onOpenMore={() => setMoreOpen(true)}
              moreActive={moreActive || moreOpen}
            />
          ) : (
            <nav
              className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line)] bg-[var(--nav)] backdrop-blur transition-transform duration-200 ease-out motion-reduce:transition-none ${
                showBottomNav
                  ? "translate-y-0"
                  : "pointer-events-none translate-y-[calc(100%+1px)]"
              }`}
              style={{ paddingBottom: "var(--safe-area-inset-bottom)" }}
              aria-hidden={!showBottomNav}
            >
              <div className="grid grid-cols-5 max-w-[720px] mx-auto">
                {mobileNav.map((n) => {
                  const Icon = n.icon;
                  const active = activeParent?.id === n.parent;
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setMoreOpen(false)}
                      className="flex min-w-0 flex-col items-center justify-center min-h-[72px] gap-0.5 px-1"
                    >
                      <span
                        className="w-[48px] h-[28px] rounded-full grid place-items-center"
                        style={{
                          background: active
                            ? "var(--primary-soft)"
                            : "transparent",
                        }}
                      >
                        <Icon
                          size={22}
                          color={active ? "var(--primary)" : "var(--muted)"}
                        />
                      </span>
                      <span
                        className="w-full truncate px-0.5 text-center text-[11px] font-bold leading-tight"
                        style={{
                          color: active ? "var(--primary)" : "var(--muted)",
                        }}
                      >
                        {t(n.labelKey)}
                      </span>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className="flex min-w-0 flex-col items-center justify-center min-h-[72px] gap-0.5 px-1"
                  aria-expanded={moreOpen}
                  aria-label={t("moreMenu")}
                >
                  <span
                    className="w-[48px] h-[28px] rounded-full grid place-items-center"
                    style={{
                      background:
                        moreActive || moreOpen
                          ? "var(--primary-soft)"
                          : "transparent",
                    }}
                  >
                    <MoreHorizontal
                      size={22}
                      color={
                        moreActive || moreOpen
                          ? "var(--primary)"
                          : "var(--muted)"
                      }
                    />
                  </span>
                  <span
                    className="w-full truncate px-0.5 text-center text-[11px] font-bold leading-tight"
                    style={{
                      color:
                        moreActive || moreOpen
                          ? "var(--primary)"
                          : "var(--muted)",
                    }}
                  >
                    {t("more")}
                  </span>
                </button>
              </div>
            </nav>
          )}
        </div>
      )}
    </OnboardingGuard>
  );
}

export function AppShell(props: {
  children: React.ReactNode;
  isAdmin?: boolean;
}) {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#FAF8F2]" />}>
      <AppShellInner {...props} />
    </Suspense>
  );
}
