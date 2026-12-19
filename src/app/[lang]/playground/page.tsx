import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { PlaygroundMenuPage } from "@/features/playground/menu";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "playground" });
  const base = "/playground";
  return {
    title: t("menu.title"),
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
  return <PlaygroundMenuPage />;
}
