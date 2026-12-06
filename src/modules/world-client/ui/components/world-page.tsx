"use client";

import { ArrowLeft, Check, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { completeLearningItemBySourceAction } from "@/app/actions/learning-items";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import type { RoadmapDef } from "@/modules/roadmaps/types/roadmap";
import type { WorldCategory } from "@/modules/world-client/constants/world";
import { isCategoryCompletedByRefs } from "@/modules/world-client/utils/world-progress-view";
import { useLearnerStore } from "@/store/learner-store";
import { PathSelectedSidebar } from "./path-selected-sidebar";

export function WorldPage({ categories }: { categories: WorldCategory[] }) {
  const selectCategory = useLearnerStore((s) => s.selectWorldCategory);
  const router = useRouter();

  return (
    <section className="max-w-[980px] mx-auto">
      <h1 className="text-[28px] font-black">Your journey</h1>
      <p className="text-[var(--muted)]">
        World 1 · Beginner — one category at a time.
      </p>
      <div className="mt-3">
        <PageSubnav />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar mt-4 pb-1">
        {[
          "World 1 · Beginner",
          "World 2 · Elementary 🔒",
          "World 3 · Intermediate 🔒",
        ].map((w, i) => (
          <button
            key={w}
            type="button"
            className={`chip whitespace-nowrap ${i === 0 ? "active" : ""}`}
          >
            {w}
          </button>
        ))}
      </div>

      <Card className="p-4 mt-3">
        <div className="flex justify-between font-bold text-sm">
          <span>HSK 1</span>
          <span>4 / 6 lessons</span>
        </div>
        <div className="h-2.5 bg-[var(--line)] rounded-full mt-2 overflow-hidden">
          <div
            className="h-full bg-[var(--primary)]"
            style={{ width: "66%" }}
          />
        </div>
        <div className="flex justify-between text-xs text-[var(--muted)] mt-2">
          <span>HSK 1 · In progress</span>
          <span>HSK 2 · Locked</span>
        </div>
      </Card>

      <div className="mt-6 relative space-y-3">
        {categories.map((cat, idx) => {
          const status = idx === 0 ? "CURRENT" : idx === 1 ? "NEXT" : "LOCKED";
          return (
            <div
              key={cat.id}
              className={`flex ${idx % 2 === 0 ? "justify-start" : "justify-end"}`}
            >
              <button
                type="button"
                onClick={() => {
                  selectCategory(cat.id);
                  router.push(`/dashboard/world/${cat.id}`);
                }}
                className="card w-[78%] sm:w-[62%] p-4 text-left pop"
              >
                <div className="flex justify-between">
                  <span className="hanzi text-2xl">{cat.hanzi}</span>
                  <span className="text-xs font-black bg-[var(--primary-soft)] text-[var(--primary)] px-2 py-1 rounded-full h-fit">
                    {status}
                  </span>
                </div>
                <b className="block mt-1">
                  {idx + 1}. {cat.name}
                </b>
                <p className="text-sm text-[var(--muted)]">{cat.desc}</p>
                <p className="text-xs font-bold mt-2">
                  4 lessons · +{cat.xp} XP
                </p>
              </button>
            </div>
          );
        })}
      </div>

      <Card className="p-4 flex gap-3 items-center mt-4">
        <span className="text-2xl">🗺️</span>
        <div>
          <b>Next milestone: HSK 1 Assessment</b>
          <p className="text-sm text-[var(--muted)]">
            Finish Greetings to unlock it.
          </p>
        </div>
      </Card>
    </section>
  );
}

export function CategoryPage({
  categoryId,
  categories,
  roadmaps = [],
}: {
  categoryId?: string;
  categories: WorldCategory[];
  roadmaps?: RoadmapDef[];
}) {
  const storeSelected = useLearnerStore((s) => s.selectedWorldCategoryId);
  const completedLessons = useLearnerStore((s) => s.completedLessons);
  const selectCategory = useLearnerStore((s) => s.selectWorldCategory);
  const startLessonStore = useLearnerStore((s) => s.startWorldLesson);
  const router = useRouter();
  const selectedId = categoryId ?? storeSelected;
  const cat = categories.find((c) => c.id === selectedId) ?? categories[0];

  useEffect(() => {
    if (categoryId && categoryId !== storeSelected) selectCategory(categoryId);
  }, [categoryId, selectCategory, storeSelected]);

  if (!cat) return null;

  const startLesson = () => {
    startLessonStore();
    router.push(`/dashboard/world/${cat.id}/lesson`);
  };
  const categoryCompleted = isCategoryCompletedByRefs(cat, completedLessons);

  return (
    <section className="mx-auto max-w-[1180px]">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => router.push("/dashboard/world")}
            className="flex items-center gap-1 font-bold min-h-[44px]"
          >
            <ArrowLeft size={18} /> Back to World
          </button>
          <div className="mt-1 mb-3">
            <PageSubnav />
          </div>

          <div className="flex gap-4 items-start mt-2">
            <div className="w-[68px] h-[68px] rounded-2xl bg-[var(--primary-soft)] grid place-items-center hanzi text-3xl shrink-0 text-[var(--primary)]">
              {cat.hanzi}
            </div>
            <div>
              <h1 className="text-[28px] font-black leading-tight">
                {cat.name}
              </h1>
              <p className="text-[var(--muted)]">{cat.desc}</p>
            </div>
          </div>

          <div className="grid gap-2 mt-5">
            {cat.lessons.map((lesson, idx) => {
              const done =
                categoryCompleted || completedLessons.includes(lesson);
              const current = idx === 2;
              const locked = idx === 3;
              return (
                <div key={lesson} className="card p-4 flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-full grid place-items-center shrink-0 font-black"
                    style={{
                      background: done
                        ? "var(--primary)"
                        : current
                          ? "var(--vermillion)"
                          : locked
                            ? "var(--line)"
                            : "var(--bar)",
                      color: done || locked ? "white" : "var(--ink)",
                    }}
                  >
                    {done ? (
                      <Check size={18} />
                    ) : locked ? (
                      <Lock size={18} />
                    ) : current ? (
                      <span
                        className="w-3 h-3 rounded-full bg-white"
                        style={{ animation: "pulseDot 1.4s infinite" }}
                      />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <b>{lesson}</b>
                    <div className="text-sm text-[var(--muted)]">
                      {done
                        ? "Completed"
                        : current
                          ? "Current · 8 min"
                          : locked
                            ? "Locked — finish Lesson 3 first"
                            : "8 min"}
                    </div>
                  </div>
                  <span className="text-xs font-black">
                    +{idx === 3 ? 180 : 120} XP
                  </span>
                  {!locked && (
                    <button
                      type="button"
                      onClick={startLesson}
                      className="btn-ghost !min-h-[40px] px-3 text-sm"
                    >
                      {done ? "Review" : "Start"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={startLesson}
            className="btn-primary mt-4"
          >
            Start lesson →
          </button>
        </div>

        <PathSelectedSidebar roadmaps={roadmaps} />
      </div>
    </section>
  );
}

export function LessonPage({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const storeSelected = useLearnerStore((s) => s.selectedWorldCategoryId);
  const catId = categoryId ?? storeSelected;

  useEffect(() => {
    // P2: hardcoded lesson prototype removed; redirect to data-driven lesson route
    router.replace(`/dashboard/world/${catId}/lesson`);
  }, [catId, router]);

  return (
    <section className="max-w-[720px] mx-auto p-4 text-center text-sm text-[var(--muted)]">
      Redirecting to the lesson...
    </section>
  );
}

export function CompletePage({
  categoryId,
  roadmaps = [],
}: {
  categoryId?: string;
  roadmaps?: RoadmapDef[];
}) {
  const router = useRouter();
  const storeSelected = useLearnerStore((s) => s.selectedWorldCategoryId);
  // P1-E: client lesson XP/counters are transitional UI state; authoritative completion is server-side.
  const selectedPathRoadmapId = useLearnerStore((s) => s.selectedPathRoadmapId);
  const markCompleted = useLearnerStore((s) => s.markWorldLessonCompletedByRef);
  const catId = categoryId ?? storeSelected;

  useEffect(() => {
    // P2: attempt server-authoritative completion for any matching learning_item
    // (sourceType='world_lesson', sourceRef like /dashboard/world/<catId>/lesson or /dashboard/world/<catId>)
    if (!catId) return;
    const refs = [
      `/dashboard/world/${catId}/lesson`,
      `/dashboard/world/${catId}/lesson/complete`,
      `/dashboard/world/${catId}`,
    ];
    void selectedPathRoadmapId;
    void roadmaps;
    (async () => {
      for (const sourceRef of refs) {
        try {
          const res = await completeLearningItemBySourceAction({
            sourceType: "world_lesson",
            sourceRef,
          });
          if (res.ok) {
            // Keep local UI mirror in sync (transitional; server remains source of truth).
            markCompleted(sourceRef);
            markCompleted(`/dashboard/world/${catId}/lesson`);
            return; // stop on first successful match
          }
        } catch {
          // ignore; no matching learning item or unauthorized
        }
      }
    })();
  }, [catId, markCompleted, roadmaps, selectedPathRoadmapId]);

  return (
    <section className="max-w-[560px] mx-auto text-center pt-4">
      <div className="text-6xl floaty">🎉</div>
      <h1 className="text-[28px] font-black mt-3">Lesson flow complete</h1>
      <p className="text-[var(--muted)]">
        Your progress is saved on the server when this step is linked to a
        lesson.
      </p>

      <div className="card p-5 mt-5 text-left text-sm text-[var(--muted)]">
        <p>
          This page is a completion checkpoint. Detailed scores and rewards are
          managed by the current learning flow; authoritative completion sync
          runs in the background when applicable.
        </p>
      </div>

      <div className="mt-5 space-y-2">
        <button
          type="button"
          onClick={() => router.push("/dashboard/world")}
          className="btn-primary"
        >
          Continue journey →
        </button>
        <button
          type="button"
          onClick={() => router.push(`/dashboard/world/${catId}`)}
          className="btn-ghost w-full"
        >
          Back to category
        </button>
      </div>
    </section>
  );
}
