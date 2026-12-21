import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { PrepTestMasteryPage } from "@/features/prep-test-mastery";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/prep-test-mastery";
  return {
    title: t("prepTestMastery"),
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
  return <PrepTestMasteryPage />;
}
