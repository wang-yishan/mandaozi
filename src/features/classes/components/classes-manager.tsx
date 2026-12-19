"use client";

import {
  Archive,
  Copy,
  Edit2,
  Eye,
  GraduationCap,
  Layers3,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { Link, useRouter } from "@/i18n/navigation";
import { useMemo, useState, useTransition } from "react";
import { formatDate as formatDateIntl } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { createClassFormSchema } from "@mandaozi/shared/schemas/class";
import type {
  AssignableAdminOption,
  AssignableStudentOption,
  ClassBatchListItem,
  ClassFormValues,
  ClassLevel,
  ClassPreviewDetail as ClassPreviewDetailData,
  ClassStatus,
} from "@mandaozi/business/classes";
import {
  archiveClassAdminAction,
  createClassAdminAction,
  getClassPreviewAction,
  updateClassAdminAction,
} from "../server/actions";
import { ClassPreviewDetail } from "./class-preview-detail";

const LEVEL_VALUES: ClassLevel[] = ["beginner", "elementary", "intermediate"];

const STATUS_VALUES: Array<Exclude<ClassStatus, "archived">> = [
  "draft",
  "upcoming",
  "active",
  "completed",
];

function toDateInput(value: string | Date | null | undefined) {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDate(value: string | null | undefined, locale: AppLocale) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return formatDateIntl(d, locale, { dateStyle: "medium" });
}

function emptyForm(): ClassFormValues {
  const today = toDateInput(new Date());
  return {
    name: "",
    code: "",
    programId: null,
    batchId: null,
    curriculumId: null,
    description: "",
    learningObjectives: "",
    programDurationValue: 3,
    programDurationUnit: "months",
    startDate: today,
    endDate: today,
    maxStudentCapacity: 20,
    level: "beginner",
    status: "draft",
    instructorIds: [],
    students: [],
  };
}

function formFromClass(item: ClassBatchListItem): ClassFormValues {
  return {
    name: item.name,
    code: item.code,
    programId: item.programId ?? null,
    batchId: item.batchId ?? null,
    curriculumId: item.curriculumId ?? null,
    description: item.description ?? "",
    learningObjectives: item.learningObjectives ?? "",
    programDurationValue: item.programDurationValue,
    programDurationUnit: item.programDurationUnit,
    startDate: toDateInput(item.startDate),
    endDate: toDateInput(item.endDate),
    maxStudentCapacity: item.maxStudentCapacity,
    level: item.level,
    status: item.status === "archived" ? "completed" : item.status,
    instructorIds: item.instructors.map((i) => i.adminUserId),
    students: item.students.map((s) => ({
      studentType: s.studentType,
      userId: s.userId,
      intensiveRegistrationId: s.intensiveRegistrationId,
    })),
  };
}

function statusBadge(status: ClassStatus) {
  const styles: Record<ClassStatus, string> = {
    draft: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
    upcoming: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    completed: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    archived: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="block space-y-1.5">
      <span className="text-sm font-semibold text-[var(--ink)]">{label}</span>
      {children}
      {hint ? (
        <span className="block text-xs text-[var(--muted)]">{hint}</span>
      ) : null}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

type Option = { id: string; name: string; code?: string; programId?: string };

export function ClassesManager({
  initialClasses,
  assignableAdmins,
  assignableStudents,
  programs = [],
  batches = [],
  curricula = [],
}: {
  initialClasses: ClassBatchListItem[];
  assignableAdmins: AssignableAdminOption[];
  assignableStudents: AssignableStudentOption[];
  programs?: Option[];
  batches?: Option[];
  curricula?: Option[];
}) {
  const t = useTranslation("classes");
  const locale = useLocale() as AppLocale;
  const levelOptions = useMemo(
    () =>
      LEVEL_VALUES.map((value) => ({
        value,
        label:
          value === "beginner"
            ? t("beginner")
            : value === "elementary"
              ? t("elementary")
              : t("intermediate"),
      })),
    [t],
  );
  const statusOptions = useMemo(
    () =>
      STATUS_VALUES.map((value) => ({
        value,
        label:
          value === "draft"
            ? t("draft")
            : value === "upcoming"
              ? t("upcoming")
              : value === "active"
                ? t("active")
                : t("completed"),
      })),
    [t],
  );
  const classFormSchema = useMemo(() => createClassFormSchema({
    dateRequired: t("valDateRequired"),
    invalidDate: t("valInvalidDate"),
    classNameRequired: t("valClassNameRequired"),
    classCodeRequired: t("valClassCodeRequired"),
    classCodeInvalid: t("valClassCodeInvalid"),
    durationMin: t("valDurationMin"),
    capacityMin: t("valCapacityMin"),
    endDateAfterStart: t("valEndDateAfterStart"),
    userIdRequired: t("valUserIdRequired"),
    intensiveIdEmptyForUser: t("valIntensiveIdEmptyForUser"),
    intensiveIdRequired: t("valIntensiveIdRequired"),
    userIdEmptyForIntensive: t("valUserIdEmptyForIntensive"),
  }), [t]);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<ClassBatchListItem[]>(initialClasses);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClassStatus | "all">("all");
  const [levelFilter, setLevelFilter] = useState<ClassLevel | "all">("all");
  const [editing, setEditing] = useState<ClassBatchListItem | null | "new">(
    null,
  );
  const [form, setForm] = useState<ClassFormValues>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSource, setStudentSource] = useState<
    "all" | "user" | "intensive_registration"
  >("all");
  const [preview, setPreview] = useState<ClassPreviewDetailData | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (levelFilter !== "all" && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter, levelFilter]);

  const visibleStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return assignableStudents.filter((s) => {
      if (studentSource !== "all" && s.studentType !== studentSource)
        return false;
      if (!q) return true;
      return [s.name, s.email ?? "", s.phone ?? "", s.sourceLabel]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [assignableStudents, studentSearch, studentSource]);

  const selectedStudentKeys = useMemo(
    () =>
      new Set(
        form.students.map((s) =>
          s.studentType === "user"
            ? `user:${s.userId}`
            : `intensive:${s.intensiveRegistrationId}`,
        ),
      ),
    [form.students],
  );

  const visibleBatches = useMemo(
    () =>
      batches.filter((b) => !form.programId || b.programId === form.programId),
    [batches, form.programId],
  );

  function openCreate() {
    setEditing("new");
    setForm(emptyForm());
    setError(null);
    setStudentSearch("");
    setStudentSource("all");
  }

  function openEdit(item: ClassBatchListItem) {
    setEditing(item);
    setForm(formFromClass(item));
    setError(null);
    setStudentSearch("");
    setStudentSource("all");
  }

  async function openPreview(item: ClassBatchListItem) {
    setError(null);
    setCopiedShare(false);
    setPreviewLoadingId(item.id);
    try {
      const detail = await getClassPreviewAction(item.id);
      if (detail) setPreview(detail);
      else setError(t("previewNotFound"));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("loadPreviewFailed"));
    } finally {
      setPreviewLoadingId(null);
    }
  }

  async function copyShareLink(classId: string) {
    const url = `${window.location.origin}/class/${classId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1500);
    } catch {
      setError(t("copyShareLinkFailed"));
    }
  }

  function closeForm() {
    if (pending) return;
    setEditing(null);
    setError(null);
  }

  function updateForm<K extends keyof ClassFormValues>(
    key: K,
    value: ClassFormValues[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleInstructor(adminUserId: string) {
    setForm((prev) => {
      const has = prev.instructorIds.includes(adminUserId);
      return {
        ...prev,
        instructorIds: has
          ? prev.instructorIds.filter((id) => id !== adminUserId)
          : [...prev.instructorIds, adminUserId],
      };
    });
  }

  function toggleStudent(option: AssignableStudentOption) {
    setForm((prev) => {
      const key = option.key;
      const exists = prev.students.some(
        (s) =>
          (s.studentType === "user"
            ? `user:${s.userId}`
            : `intensive:${s.intensiveRegistrationId}`) === key,
      );
      if (exists) {
        return {
          ...prev,
          students: prev.students.filter(
            (s) =>
              (s.studentType === "user"
                ? `user:${s.userId}`
                : `intensive:${s.intensiveRegistrationId}`) !== key,
          ),
        };
      }
      if (prev.students.length >= prev.maxStudentCapacity) return prev;
      return {
        ...prev,
        students: [
          ...prev.students,
          {
            studentType: option.studentType,
            userId: option.userId,
            intensiveRegistrationId: option.intensiveRegistrationId,
          },
        ],
      };
    });
  }

  function suggestEndDate(startDate: string, durationValue: number) {
    if (!startDate || !durationValue || durationValue < 1) return;
    const d = new Date(startDate);
    if (Number.isNaN(d.getTime())) return;
    d.setMonth(d.getMonth() + durationValue);
    updateForm("endDate", toDateInput(d));
  }

  function submitForm() {
    setError(null);
    const parsed = classFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("invalidForm"));
      return;
    }
    if (parsed.data.students.length > parsed.data.maxStudentCapacity) {
      setError(
        t("studentCountExceedsCapacity", {
          max: parsed.data.maxStudentCapacity,
        }),
      );
      return;
    }

    startTransition(async () => {
      try {
        const result =
          editing && editing !== "new"
            ? await updateClassAdminAction(editing.id, parsed.data)
            : await createClassAdminAction(parsed.data);
        setItems((prev) => {
          const idx = prev.findIndex((i) => i.id === result.id);
          if (idx === -1) return [result, ...prev];
          const next = [...prev];
          next[idx] = result;
          return next;
        });
        setEditing(null);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : t("saveFailed"));
      }
    });
  }

  function archive(item: ClassBatchListItem) {
    if (item.status === "archived") return;
    if (!window.confirm(t("archiveConfirm", { name: item.name })))
      return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await archiveClassAdminAction(item.id);
        setItems((prev) => prev.map((i) => (i.id === result.id ? result : i)));
        setEditing((prev) =>
          prev && prev !== "new" && prev.id === result.id ? result : prev,
        );
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : t("archiveFailed"));
      }
    });
  }

  const isEditing = editing !== null;
  const editingArchived =
    editing !== null && editing !== "new" && editing.status === "archived";

  return (
    <div className="min-w-0 max-w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
            {t("onlineClass")}
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
            {t("classBatchManagement")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            {t("subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white"
        >
          <Plus size={16} /> {t("createClass")}
        </button>
      </div>

      <div className="grid gap-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:grid-cols-[1fr_180px_180px]">
        <label className="relative block">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            className={`${inputCls} pl-9`}
            placeholder={t("searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          className={inputCls}
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ClassStatus | "all")
          }
        >
          <option value="all">{t("allStatus")}</option>
          {(
            [
              ...statusOptions,
              { value: "archived", label: t("archived") },
            ] as Array<{ value: ClassStatus; label: string }>
          ).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className={inputCls}
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as ClassLevel | "all")}
        >
          <option value="all">{t("allLevel")}</option>
          {levelOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {error && !isEditing ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--bg)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-semibold">{t("name")}</th>
                <th className="px-4 py-3 font-semibold">{t("level")}</th>
                <th className="px-4 py-3 font-semibold">{t("duration")}</th>
                <th className="px-4 py-3 font-semibold">{t("schedule")}</th>
                <th className="px-4 py-3 font-semibold">{t("capacity")}</th>
                <th className="px-4 py-3 font-semibold">{t("status")}</th>
                <th className="px-4 py-3 font-semibold">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-[var(--line)] align-top"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">
                      {item.name}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {item.code}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {item.instructorCount} instructor(s)
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-[var(--ink)]">
                    {item.level}
                  </td>
                  <td className="px-4 py-3 text-[var(--ink)]">
                    {item.programDurationValue} {item.programDurationUnit}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    <div>{formatDate(item.startDate, locale)}</div>
                    <div>{formatDate(item.endDate, locale)}</div>
                  </td>
                  <td className="px-4 py-3 text-[var(--ink)]">
                    {item.enrolledCount}/{item.maxStudentCapacity}
                  </td>
                  <td className="px-4 py-3">{statusBadge(item.status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openPreview(item)}
                        disabled={previewLoadingId === item.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)] disabled:opacity-50"
                      >
                        <Eye size={14} />{" "}
                        {previewLoadingId === item.id ? "Loading..." : "Preview"}
                      </button>
                      <Link
                        href={`/admin/online-class/classes/${item.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)]"
                      >
                        <Users size={14} /> {t("manage")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)]"
                      >
                        <Edit2 size={14} /> {t("edit")}
                      </button>
                      <button
                        type="button"
                        disabled={item.status === "archived" || pending}
                        onClick={() => archive(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-300"
                      >
                        <Archive size={14} /> {t("archive")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-[var(--muted)]"
                  >
                    {t("noClassesFound")}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-2xl sm:max-w-5xl sm:rounded-3xl sm:p-6">
            <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                  Class Preview
                </p>
                <h2 className="mt-1 text-xl font-black text-[var(--ink)]">
                  Preview Kelas & Silabus
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Detail ini mudah dibaca dan bisa dibagikan ke user.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyShareLink(preview.id)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--bg)]"
                >
                  <Copy size={15} /> {copiedShare ? "Copied" : "Copy Share Link"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setCopiedShare(false);
                  }}
                  className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--bg)]"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="mt-5">
              <ClassPreviewDetail
                data={preview}
                shareUrl={`${typeof window !== "undefined" ? window.location.origin : ""}/class/${preview.id}`}
              />
            </div>
          </div>
        </div>
      ) : null}

      {isEditing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-2xl sm:max-w-4xl sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-[var(--ink)]">
                  {editing === "new" ? t("createClass") : t("editClass")}
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  {t("manageClassDesc")}
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--bg)]"
              >
                <X size={18} />
              </button>
            </div>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            ) : null}
            {editingArchived ? (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                {t("archivedReadOnly")}
              </div>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t("className")}>
                <input
                  className={inputCls}
                  value={form.name}
                  disabled={editingArchived}
                  onChange={(e) => updateForm("name", e.target.value)}
                  placeholder="HSK 1 Intensive"
                />
              </Field>
              <Field label={t("classCode")}>
                <input
                  className={inputCls}
                  value={form.code}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("code", e.target.value.toUpperCase())
                  }
                  placeholder="HSK1-BATCH-01"
                />
              </Field>
              <Field
                label={t("programDurationMonths")}
                hint={t("programDurationHint")}
              >
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    className={inputCls}
                    value={form.programDurationValue}
                    disabled={editingArchived}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0);
                      updateForm("programDurationValue", val);
                    }}
                  />
                  <button
                    type="button"
                    disabled={editingArchived}
                    className="rounded-xl border border-[var(--line)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)] disabled:opacity-50"
                    onClick={() =>
                      suggestEndDate(form.startDate, form.programDurationValue)
                    }
                  >
                    {t("suggestEnd")}
                  </button>
                </div>
              </Field>
              <Field label={t("maxStudentCapacity")}>
                <input
                  type="number"
                  min={1}
                  className={inputCls}
                  value={form.maxStudentCapacity}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm(
                      "maxStudentCapacity",
                      Number(e.target.value || 0),
                    )
                  }
                />
              </Field>
              <Field label={t("startDate")}>
                <input
                  type="date"
                  className={inputCls}
                  value={form.startDate}
                  disabled={editingArchived}
                  onChange={(e) => updateForm("startDate", e.target.value)}
                />
              </Field>
              <Field label={t("endDate")}>
                <input
                  type="date"
                  className={inputCls}
                  value={form.endDate}
                  disabled={editingArchived}
                  onChange={(e) => updateForm("endDate", e.target.value)}
                />
              </Field>
              <Field label={t("level")}>
                <select
                  className={inputCls}
                  value={form.level}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("level", e.target.value as ClassLevel)
                  }
                >
                  {levelOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("status")}>
                <select
                  className={inputCls}
                  value={form.status}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm(
                      "status",
                      e.target.value as ClassFormValues["status"],
                    )
                  }
                >
                  {statusOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("program")}>
                <select
                  className={inputCls}
                  value={form.programId ?? ""}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("programId", e.target.value || null)
                  }
                >
                  <option value="">{t("none")}</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("batch")}>
                <select
                  className={inputCls}
                  value={form.batchId ?? ""}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("batchId", e.target.value || null)
                  }
                >
                  <option value="">{t("none")}</option>
                  {visibleBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.code ? ` (${b.code})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("curriculum")}>
                <select
                  className={inputCls}
                  value={form.curriculumId ?? ""}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("curriculumId", e.target.value || null)
                  }
                >
                  <option value="">{t("none")}</option>
                  {curricula.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("description")}>
                <textarea
                  className={`${inputCls} min-h-[96px]`}
                  value={form.description}
                  disabled={editingArchived}
                  onChange={(e) => updateForm("description", e.target.value)}
                  placeholder={t("description")}
                />
              </Field>
              <Field label={t("learningObjectives")}>
                <textarea
                  className={`${inputCls} min-h-[96px]`}
                  value={form.learningObjectives}
                  disabled={editingArchived}
                  onChange={(e) =>
                    updateForm("learningObjectives", e.target.value)
                  }
                  placeholder={t("learningObjectives")}
                />
              </Field>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--line)] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  <GraduationCap size={16} /> Assign Instructors
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Admins only (for now).
                </p>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {assignableAdmins.map((admin) => {
                    const checked = form.instructorIds.includes(admin.id);
                    return (
                      <label
                        key={admin.id}
                        className="flex items-start gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={editingArchived}
                          onChange={() => toggleInstructor(admin.id)}
                          className="mt-1"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium text-[var(--ink)]">
                            {admin.name}
                          </span>
                          <span className="block text-xs text-[var(--muted)]">
                            {admin.username ?? admin.email ?? admin.id}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                  {assignableAdmins.length === 0 ? (
                    <p className="text-sm text-[var(--muted)]">
                      No admins found.
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--line)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                      <Users size={16} /> Assign Students
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      From app users or intensive registrations.
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[var(--muted)]">
                    {form.students.length}/{form.maxStudentCapacity}
                  </div>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_160px]">
                  <input
                    className={inputCls}
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search student..."
                  />
                  <select
                    className={inputCls}
                    value={studentSource}
                    onChange={(e) =>
                      setStudentSource(
                        e.target.value as
                          | "all"
                          | "user"
                          | "intensive_registration",
                      )
                    }
                  >
                    <option value="all">All Sources</option>
                    <option value="user">Users</option>
                    <option value="intensive_registration">Intensive</option>
                  </select>
                </div>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {visibleStudents.map((student) => {
                    const checked = selectedStudentKeys.has(student.key);
                    const disabled =
                      editingArchived ||
                      (!checked &&
                        form.students.length >= form.maxStudentCapacity);
                    return (
                      <label
                        key={student.key}
                        className={`flex items-start gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm ${disabled ? "opacity-60" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleStudent(student)}
                          className="mt-1"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium text-[var(--ink)]">
                            {student.name}
                          </span>
                          <span className="block text-xs text-[var(--muted)]">
                            {student.sourceLabel}
                            {student.phone ? ` · ${student.phone}` : ""}
                            {student.email ? ` · ${student.email}` : ""}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                  {visibleStudents.length === 0 ? (
                    <p className="text-sm text-[var(--muted)]">
                      No students found.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <div>
                {editing !== "new" &&
                editing &&
                editing.status !== "archived" ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => archive(editing)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-4 text-sm font-bold text-amber-700 hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-300"
                  >
                    <Archive size={16} /> {t("archive")}
                  </button>
                ) : (
                  <span />
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold text-[var(--ink)] hover:bg-[var(--bg)]"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  disabled={pending || editingArchived}
                  onClick={submitForm}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Layers3 size={16} />{" "}
                  {pending
                    ? t("saving")
                    : editing === "new"
                      ? t("createClass")
                      : t("saveChanges")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
