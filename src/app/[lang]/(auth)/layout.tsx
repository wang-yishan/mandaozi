import { BrandLogo } from "@/components/shared/brand-logo";
import { Cloud, FretBorder, Lantern, VermilionOnly } from "@/components/theme";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-theme relative min-h-[100dvh] overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
      <VermilionOnly>
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <Cloud className="animate-ref-floaty absolute left-[6%] top-20 hidden w-24 opacity-50 sm:block" />
          <Cloud
            className="animate-ref-floaty absolute right-[8%] top-36 hidden w-20 opacity-40 sm:block"
            style={{ animationDelay: "1.3s" }}
          />
          <div className="absolute left-4 top-0 hidden sm:block">
            <Lantern small />
          </div>
          <div className="absolute right-4 top-0 hidden sm:block">
            <Lantern small delay="1s" />
          </div>
          <span className="hanzi-display absolute -right-4 bottom-16 hidden select-none text-[9rem] font-bold leading-none text-[var(--red)] opacity-[0.05] md:block">
            学
          </span>
        </div>
        <div className="absolute inset-x-0 top-0">
          <FretBorder className="opacity-70" />
        </div>
      </VermilionOnly>
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4 py-10 sm:px-6">
        <div className="mb-4 flex justify-end">
          <LanguageSwitcher />
        </div>
        <div className="mb-8 flex justify-center">
          <BrandLogo
            size="lg"
            priority
            className="flex-col gap-3"
            wordmarkClassName="tracking-[0.22em] text-sm text-[var(--muted)]"
          />
        </div>
        {children}
      </div>
    </div>
  );
}
