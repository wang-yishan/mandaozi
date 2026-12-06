"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { completeLearningItemBySourceAction } from "@/app/actions/learning-items";
import { WORLD_CATEGORIES } from "@/modules/world-client/constants/world";
import { useLearnerStore } from "@/store/learner-store";

export function WorldLessonClient({
  categoryId,
  learningItemTitle,
  sourceRef,
  learningItemKind,
  learningItemSourceType,
  learningItemSourceRef,
  learningItemEstimatedMin,
}: {
  categoryId: string;
  learningItemTitle?: string | null;
  sourceRef: string;
  learningItemKind?: string | null;
  learningItemSourceType?: string | null;
  learningItemSourceRef?: string | null;
  learningItemEstimatedMin?: number | null;
}) {
  const router = useRouter();
  const markCompleted = useLearnerStore((s) => s.markWorldLessonCompletedByRef);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const category = WORLD_CATEGORIES.find((c) => c.id === categoryId);

  async function handleComplete() {
    setStatus("loading");
    try {
      const res = await completeLearningItemBySourceAction({
        sourceType: "world_lesson",
        sourceRef,
      });
      if (res.ok) {
        markCompleted(sourceRef);
        setStatus("done");
        router.push(`/dashboard/world/${categoryId}`);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const canonicalLink =
    learningItemSourceRef?.startsWith("/") &&
    learningItemSourceRef !== sourceRef
      ? learningItemSourceRef
      : null;

  // P2-K/P2-B: canonical differs => redirect immediately into existing flow (practice/assessment/content).
  useEffect(() => {
    if (canonicalLink) {
      router.replace(canonicalLink);
    }
  }, [canonicalLink, router]);

  return (
    <section className="max-w-[560px] mx-auto text-center pt-4">
      <p className="text-xs font-black tracking-widest text-[var(--primary)]">
        WORLD LESSON (DATA-DRIVEN)
      </p>
      <h1 className="text-[28px] font-black mt-2">
        {category ? `${category.hanzi} ${category.name}` : "World Lesson"}
      </h1>
      <p className="text-[var(--muted)] mt-1">
        {learningItemTitle ??
          category?.desc ??
          "Complete this lesson to continue."}
      </p>
      <div className="card p-5 mt-5 text-left space-y-2">
        <p className="text-sm text-[var(--muted)]">
          This lesson is backed by a learning item. Completing it records
          progress server-authoritatively.
        </p>
        <div className="text-xs text-[var(--muted)] space-y-1">
          {category && (
            <p>
              Category: {category.name} · {category.lessons.length} lessons · +
              {category.xp} XP (legacy display)
            </p>
          )}
          {learningItemKind && <p>Kind: {learningItemKind}</p>}
          {learningItemSourceType && (
            <p>Source type: {learningItemSourceType}</p>
          )}
          {learningItemEstimatedMin != null && (
            <p>Estimated: {learningItemEstimatedMin} min</p>
          )}
          {canonicalLink && <p className="break-all">Opens: {canonicalLink}</p>}
        </div>
      </div>
      <div className="mt-5 space-y-2">
        {canonicalLink && (
          <>
            <p className="text-sm text-[var(--muted)]">
              Redirecting to linked content…
            </p>
            <button
              type="button"
              onClick={() => router.replace(canonicalLink)}
              className="btn-primary"
            >
              {learningItemKind === "assessment" ||
              learningItemSourceType === "assessment"
                ? "Open assessment →"
                : learningItemKind === "practice" ||
                    learningItemSourceType === "practice"
                  ? "Go to practice →"
                  : "Go to lesson content →"}
            </button>
          </>
        )}
        {/* P2-D: minimal progression sync only (no attempt/evidence writes here) */}
        <button
          type="button"
          onClick={handleComplete}
          disabled={status === "loading"}
          className="btn-primary"
        >
          {status === "loading" ? "Saving..." : "Mark lesson complete (server)"}
        </button>
        <button
          type="button"
          onClick={() => router.push(`/dashboard/world/${categoryId}`)}
          className="btn-ghost w-full"
        >
          Back to category
        </button>
        {status === "error" && (
          <p className="text-sm text-[var(--danger)]">
            Could not save progress. You may not be signed in or this lesson is
            not configured.
          </p>
        )}
        {status === "done" && (
          <p className="text-sm text-[var(--success)]">Saved! Redirecting...</p>
        )}
      </div>
    </section>
  );
}
