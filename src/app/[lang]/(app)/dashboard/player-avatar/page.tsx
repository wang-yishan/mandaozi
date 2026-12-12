import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/player-avatar";
  return { title: t("playerAvatar"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default async function PlayerAvatarPage() {
  await connection();
  const t = await getTranslations("dashboard");
  return (
    <section className="max-w-[900px] mx-auto space-y-4">
      <div>
        <h1 className="text-[28px] font-black">{t("playerAvatar")}</h1>
        <p className="text-[var(--muted)]">{t("playerAvatarDesc")}</p>
      </div>
      <PageSubnav />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">{t("levelProgress")}</div>
          <div className="flex items-end gap-3">
            <div className="text-4xl font-black">Lv. 1</div>
            <div className="text-sm text-[var(--muted)] pb-1">{t("beginner")}</div>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
            <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: "0%" }} />
          </div>
          <p className="text-xs text-[var(--muted)]">{t("xpProgressPlaceholder")}</p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">{t("clan")}</div>
          <div className="text-2xl font-black">{t("notJoined")}</div>
          <p className="text-sm text-[var(--muted)]">{t("clanPlaceholder")}</p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">{t("hskAchievement")}</div>
          <div className="text-2xl font-black">HSK -</div>
          <p className="text-sm text-[var(--muted)]">{t("hskPlaceholder")}</p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="text-sm font-bold text-[var(--muted)]">{t("achievements")}</div>
          <div className="text-2xl font-black">{t("badgeCount", { count: 0 })}</div>
          <p className="text-sm text-[var(--muted)]">{t("achievementsPlaceholder")}</p>
        </Card>
      </div>
    </section>
  );
}
