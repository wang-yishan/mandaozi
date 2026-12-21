import type { Metadata } from "next";
import { LegalDocPage } from "@/features/legal";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({
    locale: lang,
    namespace: "communityGuidelines",
  });
  const base = "/community-guidelines";
  return {
    title: t("meta.title"),
    description: t("meta.description"),
    alternates: {
      languages: {
        id: `/id${base}`,
        en: `/en${base}`,
        "x-default": `/id${base}`,
      },
    },
  };
}

export default function Page() {
  return (
    <LegalDocPage
      namespace="communityGuidelines"
      active="community-guidelines"
    />
  );
}
