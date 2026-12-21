import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { Hsk1ReadingPage } from "@/features/prep-test-mastery";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/prep-test-mastery/hsk/hsk1/reading";
  return {
    title: `${t("prepTestMasteryReading")} · ${t("prepTestMasteryHsk1")}`,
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
  return <Hsk1ReadingPage />;
}
