"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  publishWorldAdminAction,
  setWorldContentStatusAdminAction,
  validateWorldPublishAdminAction,
} from "@/modules/world-admin/server/actions";

export function WorldBuilderHeaderActions({
  worldId,
  status,
}: {
  worldId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const run = (fn: () => Promise<any>) => {
    setMessage(null);
    startTransition(async () => {
      try {
        const res = await fn();
        if (res?.issues) {
          const errors = res.issues.filter((i: any) => i.severity === "error");
          setMessage(
            res.ok
              ? `Validation passed${res.issues.length ? ` with ${res.issues.length} warning(s)` : ""}.`
              : `${errors.length} error(s), ${res.issues.length - errors.length} warning(s).`,
          );
        } else {
          setMessage("Updated.");
        }
        router.refresh();
      } catch (e) {
        setMessage(e instanceof Error ? e.message : "Action failed");
      }
    });
  };

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => validateWorldPublishAdminAction(worldId))}
          className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold disabled:opacity-60"
        >
          Validate
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => publishWorldAdminAction(worldId))}
          className="rounded-xl bg-[var(--primary)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Publish
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(() => setWorldContentStatusAdminAction(worldId, "archived"))
          }
          className="rounded-xl border border-red-500/30 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-60"
        >
          Archive
        </button>
        {status === "archived" && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(() => setWorldContentStatusAdminAction(worldId, "draft"))
            }
            className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold disabled:opacity-60"
          >
            Restore Draft
          </button>
        )}
      </div>
      {message && (
        <p className="max-w-xl text-xs text-[var(--muted)]">{message}</p>
      )}
    </div>
  );
}
