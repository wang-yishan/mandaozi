"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { useEffect, useMemo, useState } from "react";
import { CatalogFilters } from "./CatalogFilters";
import { CourseCard } from "./CourseCard";
import { QUICK_TOPICS } from "@mandaozi/business/class-catalog";
import {
  applyCatalog,
  countActiveFilters,
  EMPTY_CATALOG_FILTERS,
} from "@mandaozi/business/class-catalog";
import type {
  CatalogCourse,
  CatalogFilters as CatalogFiltersState,
  CatalogSort,
} from "@mandaozi/business/class-catalog";
import { CATALOG_SORTS } from "@mandaozi/business/class-catalog";

export function CourseCatalog({
  courses,
}: {
  courses: readonly CatalogCourse[];
}) {
  const t = useTranslation("courses");
  const locale = useLocale();
  const [filters, setFilters] = useState<CatalogFiltersState>(
    EMPTY_CATALOG_FILTERS,
  );
  const [sort, setSort] = useState<CatalogSort>("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const totalCount = courses.length;
  const visibleCourses = useMemo(
    () => applyCatalog(courses, filters, sort, locale),
    [courses, filters, sort, locale],
  );
  const activeFilterCount = countActiveFilters(filters);
  const hasActiveFilters =
    activeFilterCount > 0 || filters.search.trim().length > 0;
  const resultCount = visibleCourses.length;

  function resetFilters() {
    setFilters(EMPTY_CATALOG_FILTERS);
  }

  function updateSearch(value: string) {
    setFilters((current) => ({ ...current, search: value }));
  }

  function updateTopic(topic: CatalogFiltersState["topic"]) {
    setFilters((current) => ({ ...current, topic }));
  }

  useEffect(() => {
    if (!filtersOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setFiltersOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filtersOpen]);

  return (
    <div className="catalog-layout">
      <aside className="catalog-sidebar" aria-label={t("filterClassesAria")}>
        <CatalogFilters
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
        />
      </aside>

      <div className="catalog-main">
        <div className="catalog-toolbar">
          <label className="search-field">
            <span className="sr-only">{t("searchClassSr")}</span>
            <Search size={18} aria-hidden="true" className="search-icon" />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchAria")}
            />
            {filters.search.length > 0 ? (
              <button
                type="button"
                className="search-clear"
                aria-label={t("clearSearch")}
                onClick={() => updateSearch("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <label className="sort-field">
            <span className="sr-only">{t("sortAria")}</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as CatalogSort)}
              aria-label={t("sortAria")}
            >
              {CATALOG_SORTS.map((value) => (
                <option key={value} value={value}>
                  {t(("sort_" + value) as any)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="topic-chips" aria-label={t("categoryAria")}>
          {QUICK_TOPICS.map((chip) => {
            const active = filters.topic === chip.value;
            return (
              <button
                key={String(chip.value ?? "all")}
                type="button"
                className="topic-chip"
                aria-pressed={active}
                onClick={() => updateTopic(chip.value)}
              >
                {chip.value !== null ? t(("topic_" + chip.value) as any) : t("topicAll")}
              </button>
            );
          })}
        </fieldset>

        <p className="result-count" aria-live="polite">
          {t("showing")} <strong>{resultCount}</strong> {t("of")} {totalCount} {t("classesWord")}
        </p>

        {resultCount > 0 ? (
          <div className="course-grid">
            {visibleCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <output className="empty-state">
            <Search size={28} aria-hidden="true" />
            <h3>{t("noMatchTitle")}</h3>
            <p>{t("noMatchDesc")}</p>
            {hasActiveFilters ? (
              <button type="button" onClick={resetFilters}>
                {t("resetFilter")}
              </button>
            ) : null}
          </output>
        )}

        <div className="mobile-filter-bar">
          <span className="mobile-filter-count">
            <strong>{resultCount}</strong> {t("classesWord")}
          </span>
          <button
            type="button"
            className="mobile-filter-toggle"
            aria-expanded={filtersOpen}
            aria-controls="mobile-filters"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            {t("filter")}
            {activeFilterCount > 0 ? (
              <span className="filter-badge">{activeFilterCount}</span>
            ) : null}
          </button>
        </div>

        {filtersOpen ? (
          <div className="mobile-filter-layer">
            <button
              type="button"
              className="mobile-filter-backdrop"
              aria-label={t("closeFilter")}
              onClick={() => setFiltersOpen(false)}
            />
            <div
              id="mobile-filters"
              className="mobile-filter-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={t("filterClassesAria")}
            >
              <div className="mobile-filter-sheet-head">
                <span>{t("filterClassesAria")}</span>
                <button
                  type="button"
                  className="mobile-filter-close"
                  aria-label={t("closeFilter")}
                  onClick={() => setFiltersOpen(false)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="mobile-filter-sheet-body">
                <CatalogFilters
                  filters={filters}
                  onChange={setFilters}
                  onReset={resetFilters}
                />
              </div>
              <div className="mobile-filter-sheet-foot">
                <button
                  type="button"
                  className="mobile-filter-reset"
                  onClick={resetFilters}
                >
                  {t("resetFilter")}
                </button>
                <button
                  type="button"
                  className="mobile-filter-apply"
                  onClick={() => setFiltersOpen(false)}
                >
                  {t("showClasses", { count: resultCount })}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
