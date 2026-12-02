"use client";

import { useId } from "react";
import {
  COURSE_LEVEL_LABELS,
  COURSE_TYPE_LABELS,
  LEARNING_METHOD_LABELS,
  PRICE_BAND_LABELS,
} from "./data";
import { countActiveFilters, toggleValue } from "./filter";
import type {
  CatalogFilters as CatalogFiltersState,
  CourseLevel,
  CourseType,
  LearningMethod,
  PriceBand,
} from "./types";
import {
  COURSE_LEVELS,
  COURSE_TYPES,
  LEARNING_METHODS,
  PRICE_BANDS,
} from "./types";

export function CatalogFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: CatalogFiltersState;
  onChange: (next: CatalogFiltersState) => void;
  onReset: () => void;
}) {
  const id = useId();
  const priceName = `${id}-price`;
  const activeCount = countActiveFilters(filters);

  return (
    <div className="filter-panel">
      <div className="filter-panel-header">
        <span className="filter-panel-title">Filter</span>
        <button
          type="button"
          className="filter-reset"
          onClick={onReset}
          disabled={activeCount === 0 && filters.search.trim().length === 0}
        >
          Reset
        </button>
      </div>

      <fieldset className="filter-group">
        <legend>Level</legend>
        {COURSE_LEVELS.map((level: CourseLevel) => (
          <label key={level} className="filter-row">
            <input
              type="checkbox"
              checked={filters.levels.includes(level)}
              onChange={() =>
                onChange({
                  ...filters,
                  levels: toggleValue(filters.levels, level),
                })
              }
            />
            <span>{COURSE_LEVEL_LABELS[level]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Jenis kelas</legend>
        {COURSE_TYPES.map((type: CourseType) => (
          <label key={type} className="filter-row">
            <input
              type="checkbox"
              checked={filters.types.includes(type)}
              onChange={() =>
                onChange({
                  ...filters,
                  types: toggleValue(filters.types, type),
                })
              }
            />
            <span>{COURSE_TYPE_LABELS[type]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Metode belajar</legend>
        {LEARNING_METHODS.map((method: LearningMethod) => (
          <label key={method} className="filter-row">
            <input
              type="checkbox"
              checked={filters.methods.includes(method)}
              onChange={() =>
                onChange({
                  ...filters,
                  methods: toggleValue(filters.methods, method),
                })
              }
            />
            <span>{LEARNING_METHOD_LABELS[method]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Harga</legend>
        {PRICE_BANDS.map((band: PriceBand) => (
          <label key={band} className="filter-row">
            <input
              type="radio"
              name={priceName}
              checked={filters.priceBand === band}
              onChange={() => onChange({ ...filters, priceBand: band })}
            />
            <span>{PRICE_BAND_LABELS[band]}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
