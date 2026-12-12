import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlayerAvatarPage } from "@/modules/home/components/player-avatar/player-avatar-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/player-avatar";
  return {
    title: t("playerAvatar"),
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
  return <PlayerAvatarPage />;
}
