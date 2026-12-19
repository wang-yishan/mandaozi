"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/hooks";
import { useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";
import { assignIntensiveToClassAction } from "../server/actions";

export type AssignableClassOption = {
  id: string;
  name: string;
  code: string;
  status: string;
  enrolledCount: number;
  maxStudentCapacity: number;
};

export function AssignIntensiveToClassShortcut({
  intensiveRegistrationId,
  classes,
  compact = false,
}: {
  intensiveRegistrationId: string;
  classes: AssignableClassOption[];
  compact?: boolean;
}) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [classId, setClassId] = useState("");

  const available = classes.filter((c) => c.status !== "archived");

  function onAssign() {
    if (!classId) {
      toast.error(t("selectClassFirst"));
      return;
    }
    startTransition(async () => {
      try {
        const res = await assignIntensiveToClassAction({
          intensiveRegistrationId,
          classId,
        });
        if (res.alreadyAssigned) {
          toast.show(t("alreadyInClass"));
        } else {
          toast.success(t("addedToClass"));
        }
        setClassId("");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("assignFailed"));
      }
    });
  }

  if (available.length === 0) {
    return <p className="text-[11px] text-[var(--muted)]">{t("noClassToAssign")}</p>;
  }

  return (
    <div
      className={
        compact
          ? "mt-3 flex items-center gap-2"
          : "flex flex-wrap items-center gap-2"
      }
    >
      <select
        value={classId}
        onChange={(e) => setClassId(e.target.value)}
        disabled={pending}
        className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)] disabled:opacity-60"
        aria-label={t("selectClassAria")}
      >
        <option value="">{t("assignToClassPlaceholder")}</option>
        {available.map((c) => {
          const full = c.enrolledCount >= c.maxStudentCapacity;
          return (
            <option key={c.id} value={c.id} disabled={full}>
              {c.name} ({c.code}){full ? ` - ${t("classFull")}` : ""}
            </option>
          );
        })}
      </select>
      <button
        type="button"
        onClick={onAssign}
        disabled={pending || !classId}
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] px-3 text-xs font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-50"
      >
        {pending ? "..." : t("assign")}
      </button>
    </div>
  );
}
