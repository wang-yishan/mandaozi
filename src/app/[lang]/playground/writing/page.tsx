import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { HanziWritingDemoPage } from "@/features/playground/writing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "playground" });
  const base = "/playground/writing";
  return {
    title: t("writing.title"),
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
  return <HanziWritingDemoPage />;
}
