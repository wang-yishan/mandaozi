import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProfileAchievementsPage } from "@/modules/profile";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "profile" });
  const base = "/profile/achievements";
  return {
    title: t("achievements"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return <ProfileAchievementsPage />;
}
