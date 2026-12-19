"use client";

import { ArrowRight, BookOpen, Clock3, Video } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { formatHskLevels, formatPrice, getEnrollmentHref } from "@mandaozi/business/class-catalog";
import type { CatalogCourse } from "@mandaozi/business/class-catalog";

export function CourseCard({ course }: { course: CatalogCourse }) {
  const t = useTranslation("courses");
  const live = course.learningMethod === "live_online";
  return (
    <article className="course-card">
      <div
        className="course-cover"
        data-tone={course.coverTone}
        aria-hidden="true"
      >
        {course.recommendationRank !== undefined ? (
          <span className="course-cover-badge">{t("recommended")}</span>
        ) : null}
        <span className="course-cover-level">
          {t(("level_" + course.level) as any)}
        </span>
        <span className="course-cover-hsk">
          {formatHskLevels(course.hskLevels)}
        </span>
        <span className="course-cover-hanzi" lang="zh">
          {course.coverHanzi}
        </span>
      </div>
      <div className="course-card-body">
        <div className="course-card-top">
          <span className="course-type-chip">
            {t(("type_" + course.type) as any)}
          </span>
        </div>
        <h3 className="course-title">{course.name}</h3>
        <p className="course-description">{course.description}</p>
        <div className="course-meta">
          <span className="course-meta-item">
            <Clock3 size={15} aria-hidden="true" />
            {course.duration.value} {t(("duration_" + course.duration.unit) as any)}
          </span>
          <span className="course-meta-item">
            {live ? (
              <Video size={15} aria-hidden="true" />
            ) : (
              <BookOpen size={15} aria-hidden="true" />
            )}
            {t(("method_" + course.learningMethod) as any)}
          </span>
        </div>
        <div className="course-footer">
          <div className="course-price">
            <span className="course-price-value">
              {formatPrice(course.priceIdr)}
            </span>
            <span className="course-price-label">{t("perProgram")}</span>
          </div>
          <Link
            href={getEnrollmentHref(course)}
            prefetch={false}
            className="course-daftar"
            aria-label={t("registerClassAria", { name: course.name })}
          >
            {t("register")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
