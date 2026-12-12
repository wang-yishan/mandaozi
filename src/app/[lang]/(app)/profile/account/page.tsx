import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProfileAccountPage } from "@/modules/profile";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "profile" });
  const base = "/profile/account";
  return {
    title: t("account"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return <ProfileAccountPage />;
}
