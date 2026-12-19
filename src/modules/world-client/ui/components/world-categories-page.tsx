"use client";

import type { RoadmapDef } from "@mandaozi/business/roadmaps";
import type { WorldCategory } from "@/modules/world-client/constants/world";
import { CategoryPage } from "./world-page";

export function WorldCategoriesPage({
  categories,
  roadmaps = [],
}: {
  categories: WorldCategory[];
  roadmaps?: RoadmapDef[];
}) {
  return <CategoryPage categories={categories} roadmaps={roadmaps} />;
}
