"use client";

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
import type { ClassPreviewDetail as ClassPreviewDetailData } from "../types";

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function levelLabel(level: string) {
  if (level === "beginner") return "Beginner";
  if (level === "elementary") return "Elementary";
  if (level === "intermediate") return "Intermediate";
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
}: {
  data: ClassPreviewDetailData;
  shareUrl?: string;
}) {
  const objectives = data.learningObjectives
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const totalLessons =
    data.curriculum?.modules.reduce((n, m) => n + m.lessons.length, 0) ?? 0;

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
                {levelLabel(data.level)}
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
                Share link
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
            label="Jadwal"
            value={`${formatDate(data.startDate)} - ${formatDate(data.endDate)}`}
          />
          <MetaCard
            icon={<Clock3 size={14} />}
            label="Durasi"
            value={`${data.programDurationValue} ${data.programDurationUnit}`}
          />
          <MetaCard
            icon={<Users size={14} />}
            label="Kapasitas"
            value={`${data.enrolledCount}/${data.maxStudentCapacity} siswa`}
          />
          <MetaCard
            icon={<GraduationCap size={14} />}
            label="Instruktur"
            value={
              data.instructorNames.length > 0
                ? data.instructorNames.join(", ")
                : "Belum ditentukan"
            }
          />
        </div>
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
          <Target size={16} className="text-[var(--primary)]" />
          Arah Pembelajaran & Tujuan
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Gambaran kompetensi dan target yang akan dicapai di kelas ini.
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
            Tujuan pembelajaran belum ditambahkan.
          </div>
        )}
      </section>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
              <BookOpen size={16} className="text-[var(--primary)]" />
              Silabus / Arah Materi
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Struktur modul dan pelajaran yang akan dipelajari selama program.
            </p>
          </div>
          {data.curriculum ? (
            <div className="text-xs font-semibold text-[var(--muted)]">
              {data.curriculum.modules.length} modul · {totalLessons} pelajaran
            </div>
          ) : null}
        </div>

        {!data.curriculum ? (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-8 text-center">
            <div className="text-sm font-bold text-[var(--ink)]">
              Silabus belum terhubung
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Hubungkan curriculum ke kelas ini untuk menampilkan arah pembelajaran.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                Curriculum
              </div>
              <div className="mt-1 font-bold text-[var(--ink)]">
                {data.curriculum.name}
              </div>
              {data.curriculum.description ? (
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {data.curriculum.description}
                </p>
              ) : null}
            </div>

            {data.curriculum.modules.length > 0 ? (
              <div className="space-y-3">
                {data.curriculum.modules.map((mod, idx) => (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--primary)]/12 px-2 text-xs font-black text-[var(--primary)]">
                            {idx + 1}
                          </span>
                          <h3 className="font-bold text-[var(--ink)]">
                            {mod.title}
                          </h3>
                        </div>
                        {mod.description ? (
                          <p className="mt-2 text-sm text-[var(--muted)]">
                            {mod.description}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-xs font-semibold text-[var(--muted)]">
                        {mod.lessons.length} pelajaran
                      </div>
                    </div>

                    {mod.lessons.length > 0 ? (
                      <ul className="mt-3 space-y-2">
                        {mod.lessons.map((lesson, lidx) => (
                          <li
                            key={lesson.id}
                            className="flex items-start gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5"
                          >
                            <span className="mt-0.5 text-xs font-bold text-[var(--muted)]">
                              {idx + 1}.{lidx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-[var(--ink)]">
                                {lesson.title}
                              </div>
                              {lesson.estimatedMinutes ? (
                                <div className="mt-0.5 text-xs text-[var(--muted)]">
                                  ~{lesson.estimatedMinutes} menit
                                </div>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-sm text-[var(--muted)]">
                        Belum ada pelajaran di modul ini.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-6 text-sm text-[var(--muted)]">
                Curriculum belum memiliki modul.
              </div>
            )}
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--muted)]">
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)]">
          <Layers3 size={13} /> Catatan
        </span>{" "}
        Preview ini menampilkan informasi kelas dan arah pembelajaran. Detail
        operasional seperti materi, tugas, dan nilai tersedia untuk peserta yang
        terdaftar.
      </div>
    </div>
  );
}
