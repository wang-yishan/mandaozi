import { getTranslations } from "@/i18n/server";
import type { LegalDocument } from "../types";
import { LegalDocumentShell } from "./legal-document-shell";

export async function PrivacyPolicyPage() {
  const t = await getTranslations("legal");
  const termsT = await getTranslations("terms");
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
    },
    intro: t("intro"),
    sections: t.raw("sections"),
  } as LegalDocument;

  return (
    <LegalDocumentShell
      active="privacy"
      doc={doc}
      labels={{
        privacy: t("meta.title"),
        terms: termsT("meta.title"),
      }}
    />
  );
}
