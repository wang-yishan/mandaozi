import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FeaturesPageClient } from "./features-page-client";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "common" });
  const base = "/features";
  return {
    title: t("allFeatures"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function FeaturesPage() {
  return <FeaturesPageClient />;
}
