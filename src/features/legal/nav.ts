import { getTranslations } from "@/i18n/server";
import type { LegalNavItem } from "./components/legal-document-shell";

export async function getLegalNavItems(): Promise<LegalNavItem[]> {
  const [legal, terms, contact, guidelines, cookie, refunds] =
    await Promise.all([
      getTranslations("legal"),
      getTranslations("terms"),
      getTranslations("contact"),
      getTranslations("communityGuidelines"),
      getTranslations("cookiePolicy"),
      getTranslations("refunds"),
    ]);

  return [
    { key: "privacy", href: "/privacy", label: legal("meta.title") },
    {
      key: "terms",
      href: "/terms-and-conditions",
      label: terms("meta.title"),
    },
    { key: "contact", href: "/contact", label: contact("meta.title") },
    {
      key: "community-guidelines",
      href: "/community-guidelines",
      label: guidelines("meta.title"),
    },
    {
      key: "cookie-policy",
      href: "/cookie-policy",
      label: cookie("meta.title"),
    },
    { key: "refunds", href: "/refunds", label: refunds("meta.title") },
  ];
}
