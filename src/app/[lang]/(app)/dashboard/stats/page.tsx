import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HomeStatsPage } from "@/modules/home";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/stats";
  return {
    title: t("stats"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return <HomeStatsPage />;
}
