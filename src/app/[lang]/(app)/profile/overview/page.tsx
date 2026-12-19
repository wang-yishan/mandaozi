import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { ProfileOverviewPage } from "@/features/profile";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "profile" });
  const base = "/profile/overview";
  return {
    title: t("overview"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return <ProfileOverviewPage />;
}
