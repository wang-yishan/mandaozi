"use server";

import { getServerSession } from "@/features/auth/server/session";
import { recordWorldEventInputSchema } from "@mandaozi/business/world-client";
import { recordWorldEvent } from "../application/record-world-event";
import { dbWorldContentReader } from "../infrastructure/adapters/db-world-content-reader";
import { dbWorldProgressStore } from "../infrastructure/adapters/db-world-progress-store";
import type { RecordWorldEventInput, RecordWorldEventResult } from "../ports";

/**
 * Server Action (thin adapter): auth + delegation to the record-world-event use-case.
 * Business rules live in application/record-world-event.ts (testable, no Next/DB).
 */
export async function recordWorldEventAction(
  input: RecordWorldEventInput,
): Promise<RecordWorldEventResult> {
  try {
    const session = await getServerSession();
    const userId = session?.user?.id;
    if (!userId) return { ok: false, reason: "no-session" };

    const parsed = recordWorldEventInputSchema.parse(input);
    return await recordWorldEvent(
      { ...parsed, userId },
      {
        content: dbWorldContentReader,
        progressStore: dbWorldProgressStore,
        createEventId: () => `wpe-${crypto.randomUUID()}`,
      },
    );
  } catch (error) {
    console.error("[world-client] recordWorldEventAction failed:", error);
    return { ok: false, reason: "error" };
  }
}
