import { getTranslations } from "@/i18n/server";
import { getLegalNavItems } from "../nav";
import type { LegalDocument } from "../types";
import { type LegalDocKey, LegalDocumentShell } from "./legal-document-shell";

export async function LegalDocPage({
  namespace,
  active,
}: {
  namespace:
    | "legal"
    | "terms"
    | "contact"
    | "communityGuidelines"
    | "cookiePolicy"
    | "refunds";
  active: LegalDocKey;
}) {
  const [t, navItems] = await Promise.all([
    getTranslations(namespace),
    getLegalNavItems(),
  ]);
  const doc = {
    meta: {
      title: t("meta.title"),
      description: t("meta.description"),
      updatedLabel: t("meta.updatedLabel"),
      updatedDate: t("meta.updatedDate"),
      backToTop: t("meta.backToTop"),
      closing: t.has("meta.closing") ? t("meta.closing") : undefined,
      tocLabel: t.has("meta.tocLabel") ? t("meta.tocLabel") : undefined,
      relatedLabel: t.has("meta.relatedLabel")
        ? t("meta.relatedLabel")
        : undefined,
      sectionsLabel: t.has("meta.sectionsLabel")
        ? t("meta.sectionsLabel")
        : undefined,
    },
    intro: t("intro"),
    sections: t.raw("sections"),
  } as LegalDocument;

  return <LegalDocumentShell active={active} doc={doc} navItems={navItems} />;
}
