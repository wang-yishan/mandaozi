import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { ListeningDemoPage } from "@/features/playground/listening";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "playground" });
  const base = "/playground/listening";
  return {
    title: t("listening.title"),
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
  return <ListeningDemoPage />;
}
