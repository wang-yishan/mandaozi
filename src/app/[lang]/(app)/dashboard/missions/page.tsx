import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { HomeMissionsPage } from "@/features/home";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/missions";
  return { title: t("dailyMissions"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return <HomeMissionsPage />;
}
