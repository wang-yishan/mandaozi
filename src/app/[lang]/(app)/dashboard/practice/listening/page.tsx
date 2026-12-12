import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ListeningPage } from "@/modules/practice";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/practice/listening";
  return { title: t("listening"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return <ListeningPage />;
}
