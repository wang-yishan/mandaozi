import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { ReadingDemoPage } from "@/features/playground/reading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "playground" });
  const base = "/playground/reading";
  return {
    title: t("reading.title"),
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
  return <ReadingDemoPage />;
}
