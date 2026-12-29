import type { Metadata } from "next";
import { LandingPage } from "@/features/landing";
import { getTranslations } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "landing" });
  const title = t("meta.title");
  const description = t("meta.description");
  return {
    title,
    description,
    alternates: {
      languages: { id: "/id", en: "/en", "x-default": "/id" },
    },
  };
}

export default function Page() {
  return <LandingPage />;
}
