import {
  BookOpen,
  Calendar,
  Clock3,
  GraduationCap,
  Layers3,
  ListChecks,
  Target,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { CurriculumContent } from "@/features/class-delivery/components/curriculum-content";
import type { ClassPreviewDetail as ClassPreviewDetailData } from "@mandaozi/business/classes";
import { formatDate as formatDateIntl } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";

const copy = {
  id: {
    beginner: "Pemula",
    elementary: "Dasar",
    intermediate: "Menengah",
    schedule: "Jadwal",
    duration: "Durasi",
    capacity: "Kapasitas",
    instructor: "Instruktur",
    notSet: "Belum ditentukan",
    shareLink: "Tautan bagikan",
    learningDirection: "Arah Pembelajaran & Tujuan",
    learningDirectionDesc: "Gambaran kompetensi dan target yang akan dicapai di kelas ini.",
    noObjectives: "Tujuan pembelajaran belum ditambahkan.",
    syllabus: "Silabus / Arah Materi",
    syllabusDesc: "Konten kurikulum yang akan dipelajari selama program.",
    syllabusNotLinked: "Silabus belum terhubung",
    syllabusNotLinkedDesc: "Hubungkan curriculum ke kelas ini untuk menampilkan arah pembelajaran.",
    curriculum: "Kurikulum",
    noCurriculumContent: "Kurikulum belum memiliki konten.",
    note: "Catatan",
    noteDesc: "Preview ini menampilkan informasi kelas dan arah pembelajaran. Detail operasional seperti materi, tugas, dan nilai tersedia untuk peserta yang terdaftar.",
    students: "siswa",
  },
  en: {
    beginner: "Beginner",
    elementary: "Elementary",
    intermediate: "Intermediate",
    schedule: "Schedule",
    duration: "Duration",
    capacity: "Capacity",
    instructor: "Instructor",
    notSet: "Not set",
    shareLink: "Share link",
    learningDirection: "Learning Direction & Goals",
    learningDirectionDesc: "An overview of competencies and targets to achieve in this class.",
    noObjectives: "Learning objectives have not been added yet.",
    syllabus: "Syllabus / Learning Path",
    syllabusDesc: "Curriculum content to be covered during the program.",
    syllabusNotLinked: "Syllabus not linked",
    syllabusNotLinkedDesc: "Link a curriculum to this class to show the learning path.",
    curriculum: "Curriculum",
    noCurriculumContent: "This curriculum has no content yet.",
    note: "Note",
    noteDesc: "This preview shows class information and learning direction. Operational details such as materials, assignments, and grades are available to enrolled students.",
    students: "students",
  },
} as const;

function formatDate(value: string, locale: AppLocale) {
  return formatDateIntl(value, locale, { day: "numeric", month: "short", year: "numeric" });
}

function levelLabel(level: string, t: (typeof copy)[AppLocale]) {
  if (level === "beginner") return t.beginner;
  if (level === "elementary") return t.elementary;
  if (level === "intermediate") return t.intermediate;
  return level;
}

function statusTone(status: string) {
  if (status === "active")
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
  if (status === "upcoming")
    return "bg-sky-500/15 text-sky-700 dark:text-sky-300";
  if (status === "completed")
    return "bg-violet-500/15 text-violet-700 dark:text-violet-300";
  if (status === "archived")
    return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
  return "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300";
}

function MetaCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-sm font-bold text-[var(--ink)]">{value}</div>
    </div>
  );
}

export function ClassPreviewDetail({
  data,
  shareUrl,
  locale = "id",
}: {
  data: ClassPreviewDetailData;
  shareUrl?: string;
  locale?: AppLocale;
}) {
  const t = copy[locale] ?? copy.id;
  const objectives = data.learningObjectives
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusTone(data.status)}`}
              >
                {data.status}
              </span>
              <span className="inline-flex rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                {levelLabel(data.level, t)}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
              {data.name}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {data.code}
              {data.programName ? ` · ${data.programName}` : ""}
              {data.batchName ? ` · ${data.batchName}` : ""}
            </p>
            {data.description ? (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
                {data.description}
              </p>
            ) : null}
          </div>
          {shareUrl ? (
            <div className="shrink-0 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                {t.shareLink}
              </div>
              <div className="mt-1 max-w-[260px] break-all text-xs font-medium text-[var(--ink)]">
                {shareUrl}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetaCard
            icon={<Calendar size={14} />}
            label={t.schedule}
            value={`${formatDate(data.startDate, locale)} - ${formatDate(data.endDate, locale)}`}
          />
          <MetaCard
            icon={<Clock3 size={14} />}
            label={t.duration}
            value={`${data.programDurationValue} ${data.programDurationUnit}`}
          />
          <MetaCard
            icon={<Users size={14} />}
            label={t.capacity}
            value={`${data.enrolledCount}/${data.maxStudentCapacity} ${t.students}`}
          />
          <MetaCard
            icon={<GraduationCap size={14} />}
            label={t.instructor}
            value={
              data.instructorNames.length > 0
                ? data.instructorNames.join(", ")
                : t.notSet
            }
          />
        </div>
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
          <Target size={16} className="text-[var(--primary)]" />
          {t.learningDirection}
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {t.learningDirectionDesc}
        </p>
        {objectives.length > 0 ? (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {objectives.map((obj, i) => (
              <li
                key={`${i}-${obj}`}
                className="flex items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)]"
              >
                <ListChecks
                  size={15}
                  className="mt-0.5 shrink-0 text-[var(--primary)]"
                />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-6 text-sm text-[var(--muted)]">
            {t.noObjectives}
          </div>
        )}
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
            <BookOpen size={16} className="text-[var(--primary)]" />
            {t.syllabus}
          </div>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t.syllabusDesc}
          </p>
        </div>

        {!data.curriculum ? (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-8 text-center">
            <div className="text-sm font-bold text-[var(--ink)]">
              {t.syllabusNotLinked}
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t.syllabusNotLinkedDesc}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                {t.curriculum}
              </div>
              <div className="mt-1 font-bold text-[var(--ink)]">
                {data.curriculum.name}
              </div>
              {data.curriculum.description ? (
                <p className="mt-1 text-sm text-[var(--muted)] whitespace-pre-wrap">
                  {data.curriculum.description}
                </p>
              ) : null}
            </div>
            {data.curriculum.content ? (
              <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
                <CurriculumContent source={data.curriculum.content} />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-6 text-sm text-[var(--muted)]">
                {t.noCurriculumContent}
              </div>
            )}
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--muted)]">
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)]">
          <Layers3 size={13} /> {t.note}
        </span>{" "}
        {t.noteDesc}
      </div>
    </div>
  );
}
