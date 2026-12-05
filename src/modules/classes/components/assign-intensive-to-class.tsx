"use client";

import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [classId, setClassId] = useState("");

  const available = classes.filter((c) => c.status !== "archived");

  function onAssign() {
    if (!classId) {
      toast.error("Pilih kelas dulu");
      return;
    }
    startTransition(async () => {
      try {
        const res = await assignIntensiveToClassAction({
          intensiveRegistrationId,
          classId,
        });
        if (res.alreadyAssigned) {
          toast.show("Pendaftar sudah ada di kelas ini");
        } else {
          toast.success("Pendaftar ditambahkan ke kelas");
        }
        setClassId("");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Gagal assign ke kelas");
      }
    });
  }

  if (available.length === 0) {
    return (
      <p className="text-[11px] text-[var(--muted)]">
        Belum ada kelas untuk di-assign.
      </p>
    );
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
        aria-label="Pilih kelas"
      >
        <option value="">Assign ke kelas...</option>
        {available.map((c) => {
          const full = c.enrolledCount >= c.maxStudentCapacity;
          return (
            <option key={c.id} value={c.id} disabled={full}>
              {c.name} ({c.code}){full ? " - penuh" : ""}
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
        {pending ? "..." : "Assign"}
      </button>
    </div>
  );
}
