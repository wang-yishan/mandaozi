import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HomeMissionsPage } from "@/modules/home";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/missions";
  return { title: t("dailyMissions"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return <HomeMissionsPage />;
}
