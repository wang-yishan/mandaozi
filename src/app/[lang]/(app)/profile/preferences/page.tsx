import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { ProfilePreferencesPage } from "@/features/profile";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "profile" });
  const base = "/profile/preferences";
  return {
    title: t("preferences"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return <ProfilePreferencesPage />;
}
