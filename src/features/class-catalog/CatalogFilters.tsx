"use client";

import { useId } from "react";
import { useTranslation } from "@/i18n/hooks";
import { countActiveFilters, toggleValue } from "@mandaozi/business/class-catalog";
import type {
  CatalogFilters as CatalogFiltersState,
  CourseLevel,
  CourseType,
  LearningMethod,
  PriceBand,
} from "@mandaozi/business/class-catalog";
import {
  COURSE_LEVELS,
  COURSE_TYPES,
  LEARNING_METHODS,
  PRICE_BANDS,
} from "@mandaozi/business/class-catalog";

export function CatalogFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: CatalogFiltersState;
  onChange: (next: CatalogFiltersState) => void;
  onReset: () => void;
}) {
  const t = useTranslation("courses");
  const id = useId();
  const priceName = `${id}-price`;
  const activeCount = countActiveFilters(filters);

  return (
    <div className="filter-panel">
      <div className="filter-panel-header">
        <span className="filter-panel-title">{t("filterTitle")}</span>
        <button
          type="button"
          className="filter-reset"
          onClick={onReset}
          disabled={activeCount === 0 && filters.search.trim().length === 0}
        >
          {t("reset")}
        </button>
      </div>

      <fieldset className="filter-group">
        <legend>{t("level")}</legend>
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
            <span>{t(("level_" + level) as any)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>{t("classType")}</legend>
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
            <span>{t(("type_" + type) as any)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>{t("learningMethod")}</legend>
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
            <span>{t(("method_" + method) as any)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>{t("price")}</legend>
        {PRICE_BANDS.map((band: PriceBand) => (
          <label key={band} className="filter-row">
            <input
              type="radio"
              name={priceName}
              checked={filters.priceBand === band}
              onChange={() => onChange({ ...filters, priceBand: band })}
            />
            <span>{t(("price_" + band) as any)}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
