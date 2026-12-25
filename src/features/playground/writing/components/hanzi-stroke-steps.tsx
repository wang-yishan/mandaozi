"use client";

import type { HanziStrokeStepModel } from "@mandaozi/shared/hanzi/stroke-steps";
import { Skeleton } from "@/components/ui/skeleton";
import { useHanziStrokeSteps } from "../hooks/use-hanzi-stroke-steps";

const STEP_OPTIONS = { length: 72, padding: 5 } as const;
const STEP_ROW = "flex flex-wrap justify-center gap-2";
const STEP_TILE =
  "basis-[calc((100%_-_16px)/3)] sm:basis-[calc((100%_-_24px)/4)] md:basis-[calc((100%_-_32px)/5)] " +
  "rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1.5 space-y-1";

type HanziStrokeStepsProps = {
  char: string;
  className?: string;
  errorMessage?: string;
};

function StepSvg({ model }: { model: HanziStrokeStepModel }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${model.length} ${model.length}`}
      width={model.length}
      height={model.length}
      aria-hidden="true"
      focusable="false"
      className="border border-[#d1d5db]"
    >
      {model.gridLines.map((line) => (
        <line
          key={`${line.x1}-${line.y1}-${line.x2}-${line.y2}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="#e5e7eb"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
      ))}
      <g transform={model.transform}>
        {model.paths.map((path) => (
          <path key={`${path.d}-${path.fill}`} d={path.d} fill={path.fill} />
        ))}
      </g>
    </svg>
  );
}

/** Renders one numbered tile per stroke, from step 1 to the final stroke. */
export function HanziStrokeSteps({
  char,
  className = "",
  errorMessage,
}: HanziStrokeStepsProps) {
  const { status, models, error } = useHanziStrokeSteps(char, STEP_OPTIONS);

  if (status === "loading" || status === "idle") {
    return (
      <div className={`${STEP_ROW} ${className}`} aria-busy="true">
        {[1, 2, 3, 4, 5, 6].map((slot) => (
          <div key={`skeleton-${slot}`} className={STEP_TILE}>
            <Skeleton className="mx-auto h-[72px] w-[72px] rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <p className="text-sm text-red-600">
        {errorMessage ?? error ?? "Failed to load the Hanzi stroke steps."}
      </p>
    );
  }

  return (
    <div className={`${STEP_ROW} ${className}`}>
      {models.map((model, index) => (
        <div key={`${char}-${index + 1}`} className={STEP_TILE}>
          <div
            className="flex min-h-[86px] items-center justify-center rounded-lg border border-[var(--line)] bg-white/60 p-1"
            role="img"
            aria-label={`${char} step ${index + 1} of ${models.length}`}
          >
            <StepSvg model={model} />
          </div>
          <p className="text-center text-[11px] font-semibold text-muted-foreground">
            {index + 1}
          </p>
        </div>
      ))}
    </div>
  );
}
