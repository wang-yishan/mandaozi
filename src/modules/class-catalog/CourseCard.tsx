import { ArrowRight, BookOpen, Clock3, Video } from "lucide-react";
import Link from "next/link";
import {
  COURSE_LEVEL_LABELS,
  COURSE_TYPE_LABELS,
  LEARNING_METHOD_LABELS,
} from "./data";
import {
  formatDuration,
  formatHskLevels,
  formatPrice,
  getEnrollmentHref,
} from "./filter";
import type { CatalogCourse } from "./types";

export function CourseCard({ course }: { course: CatalogCourse }) {
  const live = course.learningMethod === "live_online";
  return (
    <article className="course-card">
      <div
        className="course-cover"
        data-tone={course.coverTone}
        aria-hidden="true"
      >
        {course.recommendationRank !== undefined ? (
          <span className="course-cover-badge">Rekomendasi</span>
        ) : null}
        <span className="course-cover-level">
          {COURSE_LEVEL_LABELS[course.level]}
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
            {COURSE_TYPE_LABELS[course.type]}
          </span>
        </div>
        <h3 className="course-title">{course.name}</h3>
        <p className="course-description">{course.description}</p>
        <div className="course-meta">
          <span className="course-meta-item">
            <Clock3 size={15} aria-hidden="true" />
            {formatDuration(course)}
          </span>
          <span className="course-meta-item">
            {live ? (
              <Video size={15} aria-hidden="true" />
            ) : (
              <BookOpen size={15} aria-hidden="true" />
            )}
            {LEARNING_METHOD_LABELS[course.learningMethod]}
          </span>
        </div>
        <div className="course-footer">
          <div className="course-price">
            <span className="course-price-value">
              {formatPrice(course.priceIdr)}
            </span>
            <span className="course-price-label">per program</span>
          </div>
          <Link
            href={getEnrollmentHref(course)}
            prefetch={false}
            className="course-daftar"
            aria-label={`Daftar kelas ${course.name}`}
          >
            Daftar
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
