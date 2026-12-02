"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CatalogFilters } from "./CatalogFilters";
import { CourseCard } from "./CourseCard";
import { CATALOG_SORT_LABELS, COURSE_TOPIC_LABELS, QUICK_TOPICS } from "./data";
import {
  applyCatalog,
  countActiveFilters,
  EMPTY_CATALOG_FILTERS,
} from "./filter";
import type {
  CatalogCourse,
  CatalogFilters as CatalogFiltersState,
  CatalogSort,
} from "./types";
import { CATALOG_SORTS } from "./types";

export function CourseCatalog({
  courses,
}: {
  courses: readonly CatalogCourse[];
}) {
  const [filters, setFilters] = useState<CatalogFiltersState>(
    EMPTY_CATALOG_FILTERS,
  );
  const [sort, setSort] = useState<CatalogSort>("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const totalCount = courses.length;
  const visibleCourses = useMemo(
    () => applyCatalog(courses, filters, sort),
    [courses, filters, sort],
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
      <aside className="catalog-sidebar" aria-label="Filter kelas">
        <CatalogFilters
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
        />
      </aside>

      <div className="catalog-main">
        <div className="catalog-toolbar">
          <label className="search-field">
            <span className="sr-only">Cari kelas</span>
            <Search size={18} aria-hidden="true" className="search-icon" />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Cari kelas, level, atau topik..."
              aria-label="Cari kelas, level, atau topik"
            />
            {filters.search.length > 0 ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Hapus pencarian"
                onClick={() => updateSearch("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <label className="sort-field">
            <span className="sr-only">Urutkan kelas</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as CatalogSort)}
              aria-label="Urutkan kelas"
            >
              {CATALOG_SORTS.map((value) => (
                <option key={value} value={value}>
                  {CATALOG_SORT_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="topic-chips" aria-label="Kategori kelas">
          {QUICK_TOPICS.map((chip) => {
            const active = filters.topic === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                className="topic-chip"
                aria-pressed={active}
                onClick={() => updateTopic(chip.value)}
              >
                {chip.value !== null
                  ? COURSE_TOPIC_LABELS[chip.value]
                  : chip.label}
              </button>
            );
          })}
        </fieldset>

        <p className="result-count" aria-live="polite">
          Menampilkan <strong>{resultCount}</strong> dari {totalCount} kelas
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
            <h3>Belum ada kelas yang cocok</h3>
            <p>Coba kata kunci lain atau kurangi filter yang dipilih.</p>
            {hasActiveFilters ? (
              <button type="button" onClick={resetFilters}>
                Reset filter
              </button>
            ) : null}
          </output>
        )}

        <div className="mobile-filter-bar">
          <span className="mobile-filter-count">
            <strong>{resultCount}</strong> kelas
          </span>
          <button
            type="button"
            className="mobile-filter-toggle"
            aria-expanded={filtersOpen}
            aria-controls="mobile-filters"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filter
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
              aria-label="Tutup filter"
              onClick={() => setFiltersOpen(false)}
            />
            <div
              id="mobile-filters"
              className="mobile-filter-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Filter kelas"
            >
              <div className="mobile-filter-sheet-head">
                <span>Filter kelas</span>
                <button
                  type="button"
                  className="mobile-filter-close"
                  aria-label="Tutup filter"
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
                  Reset
                </button>
                <button
                  type="button"
                  className="mobile-filter-apply"
                  onClick={() => setFiltersOpen(false)}
                >
                  Tampilkan {resultCount} kelas
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
