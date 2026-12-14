"use client";

import { Bell, Globe, Palette, Target, Volume2 } from "lucide-react";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { SaveIndicator } from "@/components/ui/save-indicator";
import { useTranslation } from "@/i18n/hooks";
import { type Level, useLearnerStore } from "@/store/learner-store";
import { THEMES } from "@/themes";
import { useAppTheme } from "@/themes/use-app-theme";

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="w-[52px] h-[30px] rounded-full p-1 transition-colors shrink-0"
      style={{ background: checked ? "var(--primary)" : "var(--line)" }}
    >
      <span
        className="block w-[22px] h-[22px] bg-white rounded-full shadow transition-transform"
        style={{ transform: checked ? "translateX(22px)" : "translateX(0)" }}
      />
    </button>
  );
}

const LEVELS: Level[] = [
  "Beginner · HSK 1–2",
  "Elementary · HSK 3",
  "Intermediate",
];

export function ProfilePreferencesPage() {
  const t = useTranslation("profile");
  const s = useLearnerStore();
  const { theme, setTheme, mounted } = useAppTheme();
  return (
    <section className="max-w-[760px] mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-black">{t("preferencesTitle")}</h1>
          <p className="text-sm text-[var(--muted)]">{t("preferencesDesc")}</p>
        </div>
        <SaveIndicator />
      </div>
      <PageSubnav />

      <Card className="p-5">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Target size={18} /> {t("learningPreferences")}
        </h2>
        <div className="mt-4 divide-y divide-[var(--line)]">
          <div className="py-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">{t("dailyGoal")}</div>
              <div className="text-sm text-[var(--muted)]">
                {t("minutesPerDay", { count: s.dailyGoal })}
              </div>
            </div>
            <div className="flex gap-1">
              {[5, 10, 15].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    s.setDailyGoal(m as 5 | 10 | 15);
                    s.showToast(t("dailyGoalToast", { count: m }));
                  }}
                  className={`min-h-[40px] px-3 rounded-full text-sm font-bold border ${s.dailyGoal === m ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--line)]"}`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">{t("hskTarget")}</div>
              <div className="text-sm text-[var(--muted)]">{s.level}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                const idx = LEVELS.indexOf(s.level);
                s.setLevel(LEVELS[(idx + 1) % LEVELS.length]);
                s.showToast(t("levelUpdated"));
              }}
              className="min-h-[40px] px-4 rounded-full border border-[var(--line)] font-bold text-sm"
            >
              {t("change")}
            </button>
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell size={18} />
              <div>
                <div className="font-bold">{t("reminders")}</div>
                <div className="text-sm text-[var(--muted)]">
                  {t("remindersDesc")}
                </div>
              </div>
            </div>
            <Toggle
              checked={s.reminders}
              label={t("reminders")}
              onChange={(v) => {
                s.setReminders(v);
                s.showToast(v ? t("remindersOn") : t("remindersOff"));
              }}
            />
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Volume2 size={18} />
              <div>
                <div className="font-bold">{t("sound")}</div>
                <div className="text-sm text-[var(--muted)]">
                  {t("soundDesc")}
                </div>
              </div>
            </div>
            <Toggle
              checked={s.sound}
              label={t("sound")}
              onChange={(v) => {
                s.setSound(v);
                s.showToast(v ? t("soundOn") : t("soundOff"));
              }}
            />
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe size={18} />
              <div>
                <div className="font-bold">{t("language")}</div>
                <div className="text-sm text-[var(--muted)]">{s.language}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                s.toggleLanguage();
                s.showToast(t("languageUpdated"));
              }}
              className="min-h-[40px] px-4 rounded-full border border-[var(--line)] font-bold text-sm"
            >
              {t("change")}
            </button>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Palette size={18} /> {t("appearance")}
        </h2>
        <p className="text-sm text-[var(--muted)] mt-1">
          {t("appearanceDesc")}
        </p>
        <div className="grid grid-cols-3 gap-2 mt-4">
          {THEMES.map((item) => {
            const active = mounted && theme === item.id;
            const label = t.has(item.id) ? t(item.id) : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTheme(item.id);
                  s.showToast(t("themeToast", { mode: label }));
                }}
                className={`min-h-[52px] rounded-2xl border font-bold text-sm ${active ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--line)]"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
