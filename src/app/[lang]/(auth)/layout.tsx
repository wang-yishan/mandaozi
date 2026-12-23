import { BrandLogo } from "@/components/shared/brand-logo";
import { LanguageSwitcher } from "@/i18n/components/LanguageSwitcher";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4 py-10 sm:px-6">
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
