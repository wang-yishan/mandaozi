import { and, asc, desc, eq, inArray, like, or } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
  batches,
  classes,
  classInstructors,
  classStudents,
  curricula,
  intensivePrograms,
  intensiveRegistrations,
  learningModules,
  lessons,
  users,
} from "@/db/schema";
import type {
  AssignableAdminOption,
  AssignableStudentOption,
  ClassBatchListItem,
  ClassInstructorRecord,
  ClassLevel,
  ClassPreviewDetail,
  ClassStatus,
  ClassStudentRecord,
  ClassStudentType,
  UpcomingClassOption,
} from "@/modules/classes/types";

type ClassRow = typeof classes.$inferSelect;

function toIso(v: Date | number | string | null | undefined): string | null {
  if (v == null) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function toIsoRequired(v: Date | number | string): string {
  return toIso(v) ?? new Date().toISOString();
}

function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

function makeId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

async function getInstructorRecords(
  classIds: string[],
): Promise<Map<string, ClassInstructorRecord[]>> {
  const map = new Map<string, ClassInstructorRecord[]>();
  if (classIds.length === 0) return map;
  const rows = await db
    .select({
      id: classInstructors.id,
      classId: classInstructors.classId,
      adminUserId: classInstructors.adminUserId,
      createdAt: classInstructors.createdAt,
      adminName: users.name,
      adminUsername: users.username,
      adminEmail: users.email,
    })
    .from(classInstructors)
    .leftJoin(users, eq(classInstructors.adminUserId, users.id))
    .where(inArray(classInstructors.classId, classIds))
    .all();

  for (const r of rows) {
    const arr = map.get(r.classId) ?? [];
    arr.push({
      id: r.id,
      classId: r.classId,
      adminUserId: r.adminUserId,
      adminName: r.adminName ?? "Admin",
      adminUsername: r.adminUsername ?? null,
      adminEmail: r.adminEmail ?? null,
      createdAt: toIsoRequired(r.createdAt),
    });
    map.set(r.classId, arr);
  }
  return map;
}

async function getStudentRecords(
  classIds: string[],
): Promise<Map<string, ClassStudentRecord[]>> {
  const map = new Map<string, ClassStudentRecord[]>();
  if (classIds.length === 0) return map;
  const rows = await db
    .select()
    .from(classStudents)
    .where(inArray(classStudents.classId, classIds))
    .orderBy(asc(classStudents.createdAt))
    .all();

  for (const r of rows) {
    const arr = map.get(r.classId) ?? [];
    arr.push({
      id: r.id,
      classId: r.classId,
      studentType: r.studentType as ClassStudentType,
      userId: r.userId ?? null,
      intensiveRegistrationId: r.intensiveRegistrationId ?? null,
      studentName: r.studentName,
      studentPhone: r.studentPhone ?? null,
      studentEmail: r.studentEmail ?? null,
      createdAt: toIsoRequired(r.createdAt),
    });
    map.set(r.classId, arr);
  }
  return map;
}

function mapClassRow(
  row: ClassRow,
  instructors: ClassInstructorRecord[],
  students: ClassStudentRecord[],
): ClassBatchListItem {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    programId: row.programId ?? null,
    batchId: row.batchId ?? null,
    curriculumId: row.curriculumId ?? null,
    description: row.description ?? "",
    learningObjectives: row.learningObjectives ?? "",
    programDurationValue: row.programDurationValue,
    programDurationUnit: (row.programDurationUnit as "months") ?? "months",
    startDate: toIsoRequired(row.startDate),
    endDate: toIsoRequired(row.endDate),
    maxStudentCapacity: row.maxStudentCapacity,
    level: row.level as ClassLevel,
    status: row.status as ClassStatus,
    archivedAt: toIso(row.archivedAt),
    createdAt: toIsoRequired(row.createdAt),
    updatedAt: toIsoRequired(row.updatedAt),
    instructorCount: instructors.length,
    enrolledCount: students.length,
    instructors,
    students,
  };
}

export async function listClassesForAdmin(filters?: {
  search?: string;
  status?: ClassStatus | "all";
  level?: ClassLevel | "all";
}): Promise<ClassBatchListItem[]> {
  const conds = [] as any[];
  const search = filters?.search?.trim();
  if (search) {
    const p = `%${search}%`;
    conds.push(or(like(classes.name, p), like(classes.code, p)));
  }
  if (filters?.status && filters.status !== "all") {
    conds.push(eq(classes.status, filters.status));
  }
  if (filters?.level && filters.level !== "all") {
    conds.push(eq(classes.level, filters.level));
  }

  const where = conds.length > 0 ? and(...conds) : undefined;
  const rows = await db
    .select()
    .from(classes)
    .where(where)
    .orderBy(desc(classes.createdAt), desc(classes.id))
    .all();

  const ids = rows.map((r: any) => r.id);
  const [instructorsMap, studentsMap] = await Promise.all([
    getInstructorRecords(ids),
    getStudentRecords(ids),
  ]);

  return rows.map((r: any) =>
    mapClassRow(r, instructorsMap.get(r.id) ?? [], studentsMap.get(r.id) ?? []),
  );
}

export async function getClassDetailForAdmin(
  classId: string,
): Promise<ClassBatchListItem | null> {
  const row = await db
    .select()
    .from(classes)
    .where(eq(classes.id, classId))
    .get();
  if (!row) return null;
  const [instructorsMap, studentsMap] = await Promise.all([
    getInstructorRecords([classId]),
    getStudentRecords([classId]),
  ]);
  return mapClassRow(
    row,
    instructorsMap.get(classId) ?? [],
    studentsMap.get(classId) ?? [],
  );
}

export async function createClassForAdmin(
  input: {
    name: string;
    code: string;
    programId?: string | null;
    batchId?: string | null;
    curriculumId?: string | null;
    description: string;
    learningObjectives: string;
    programDurationValue: number;
    programDurationUnit: "months";
    startDate: string;
    endDate: string;
    maxStudentCapacity: number;
    level: ClassLevel;
    status: Exclude<ClassStatus, "archived">;
    instructorIds: string[];
    students: Array<{
      studentType: ClassStudentType;
      userId: string | null;
      intensiveRegistrationId: string | null;
    }>;
  },
  adminId: string,
): Promise<ClassBatchListItem> {
  const now = new Date();
  const id = makeId("class");
  const code = normalizeCode(input.code);

  const existing = await db
    .select({ id: classes.id })
    .from(classes)
    .where(eq(classes.code, code))
    .get();
  if (existing) throw new Error("Class code already exists");

  await db
    .insert(classes)
    .values({
      id,
      name: input.name.trim(),
      code,
      programId: input.programId ?? null,
      batchId: input.batchId ?? null,
      curriculumId: input.curriculumId ?? null,
      description: input.description ?? "",
      learningObjectives: input.learningObjectives ?? "",
      programDurationValue: input.programDurationValue,
      programDurationUnit: input.programDurationUnit,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      maxStudentCapacity: input.maxStudentCapacity,
      level: input.level,
      status: input.status,
      createdByAdminId: adminId,
      updatedByAdminId: adminId,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  await replaceClassInstructors(id, input.instructorIds, adminId);
  await replaceClassStudents(
    id,
    input.students,
    input.maxStudentCapacity,
    adminId,
  );

  const detail = await getClassDetailForAdmin(id);
  if (!detail) throw new Error("Failed to create class");
  return detail;
}

export async function updateClassForAdmin(
  classId: string,
  input: {
    name: string;
    code: string;
    programId?: string | null;
    batchId?: string | null;
    curriculumId?: string | null;
    description: string;
    learningObjectives: string;
    programDurationValue: number;
    programDurationUnit: "months";
    startDate: string;
    endDate: string;
    maxStudentCapacity: number;
    level: ClassLevel;
    status: Exclude<ClassStatus, "archived">;
    instructorIds: string[];
    students: Array<{
      studentType: ClassStudentType;
      userId: string | null;
      intensiveRegistrationId: string | null;
    }>;
  },
  adminId: string,
): Promise<ClassBatchListItem> {
  const existing = await db
    .select()
    .from(classes)
    .where(eq(classes.id, classId))
    .get();
  if (!existing) throw new Error("Class not found");
  if (existing.status === "archived")
    throw new Error("Archived class cannot be edited");

  const code = normalizeCode(input.code);
  const codeOwner = await db
    .select({ id: classes.id })
    .from(classes)
    .where(eq(classes.code, code))
    .get();
  if (codeOwner && codeOwner.id !== classId)
    throw new Error("Class code already exists");

  await db
    .update(classes)
    .set({
      name: input.name.trim(),
      code,
      programId: input.programId ?? null,
      batchId: input.batchId ?? null,
      curriculumId: input.curriculumId ?? null,
      description: input.description ?? "",
      learningObjectives: input.learningObjectives ?? "",
      programDurationValue: input.programDurationValue,
      programDurationUnit: input.programDurationUnit,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      maxStudentCapacity: input.maxStudentCapacity,
      level: input.level,
      status: input.status,
      updatedByAdminId: adminId,
      updatedAt: new Date(),
    })
    .where(eq(classes.id, classId))
    .run();

  await replaceClassInstructors(classId, input.instructorIds, adminId);
  await replaceClassStudents(
    classId,
    input.students,
    input.maxStudentCapacity,
    adminId,
  );

  const detail = await getClassDetailForAdmin(classId);
  if (!detail) throw new Error("Failed to update class");
  return detail;
}

export async function archiveClassForAdmin(
  classId: string,
  adminId: string,
): Promise<ClassBatchListItem> {
  const existing = await db
    .select({ id: classes.id, status: classes.status })
    .from(classes)
    .where(eq(classes.id, classId))
    .get();
  if (!existing) throw new Error("Class not found");
  if (existing.status !== "archived") {
    await db
      .update(classes)
      .set({
        status: "archived",
        archivedAt: new Date(),
        updatedByAdminId: adminId,
        updatedAt: new Date(),
      })
      .where(eq(classes.id, classId))
      .run();
  }
  const detail = await getClassDetailForAdmin(classId);
  if (!detail) throw new Error("Failed to archive class");
  return detail;
}

async function replaceClassInstructors(
  classId: string,
  instructorIds: string[],
  adminId: string,
) {
  const uniqueIds = Array.from(new Set(instructorIds.filter(Boolean)));
  if (uniqueIds.length > 0) {
    const admins = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          inArray(users.id, uniqueIds),
          inArray(users.role, ["admin", "owner"]),
        ),
      )
      .all();
    const allowed = new Set(admins.map((a: any) => a.id));
    const invalid = uniqueIds.filter((id) => !allowed.has(id));
    if (invalid.length > 0)
      throw new Error("One or more instructors are not valid admins");
  }

  await db
    .delete(classInstructors)
    .where(eq(classInstructors.classId, classId))
    .run();
  if (uniqueIds.length === 0) return;
  const now = new Date();
  for (const adminUserId of uniqueIds) {
    await db
      .insert(classInstructors)
      .values({
        id: makeId("clsinst"),
        classId,
        adminUserId,
        assignedByAdminId: adminId,
        createdAt: now,
      })
      .run();
  }
}

function studentKey(ref: {
  studentType: ClassStudentType;
  userId: string | null;
  intensiveRegistrationId: string | null;
}) {
  return ref.studentType === "user"
    ? `user:${ref.userId}`
    : `intensive:${ref.intensiveRegistrationId}`;
}

export async function assignIntensiveRegistrationToClass(params: {
  classId: string;
  intensiveRegistrationId: string;
  adminId: string;
}): Promise<{ ok: true; alreadyAssigned?: boolean }> {
  const cls = (await db
    .select()
    .from(classes)
    .where(eq(classes.id, params.classId))
    .get()) as ClassRow | undefined;
  if (!cls) throw new Error("Class not found");
  if (cls.status === "archived" || cls.archivedAt) {
    throw new Error("Cannot assign student to an archived class");
  }

  const reg = await db
    .select({
      id: intensiveRegistrations.id,
      userId: intensiveRegistrations.userId,
      fullName: intensiveRegistrations.fullName,
      phoneNumber: intensiveRegistrations.phoneNumber,
    })
    .from(intensiveRegistrations)
    .where(eq(intensiveRegistrations.id, params.intensiveRegistrationId))
    .get();
  if (!reg) throw new Error("Intensive registration not found");

  const existingByReg = await db
    .select({ id: classStudents.id })
    .from(classStudents)
    .where(
      and(
        eq(classStudents.classId, params.classId),
        eq(classStudents.intensiveRegistrationId, params.intensiveRegistrationId),
      ),
    )
    .get();
  if (existingByReg) return { ok: true, alreadyAssigned: true };

  if (reg.userId) {
    const existingByUser = await db
      .select({ id: classStudents.id })
      .from(classStudents)
      .where(
        and(
          eq(classStudents.classId, params.classId),
          eq(classStudents.userId, reg.userId),
        ),
      )
      .get();
    if (existingByUser) {
      throw new Error(`Student already assigned in this class: ${reg.fullName}`);
    }
  }

  const current = await db
    .select({ id: classStudents.id })
    .from(classStudents)
    .where(eq(classStudents.classId, params.classId))
    .all();
  if (current.length >= cls.maxStudentCapacity) {
    throw new Error(`Class is full (${cls.maxStudentCapacity} students)`);
  }

  await db
    .insert(classStudents)
    .values({
      id: makeId("clsstu"),
      classId: params.classId,
      studentType: "intensive_registration",
      userId: reg.userId ?? null,
      intensiveRegistrationId: reg.id,
      studentName: reg.fullName,
      studentPhone: reg.phoneNumber ?? null,
      studentEmail: null,
      assignedByAdminId: params.adminId,
      createdAt: new Date(),
    })
    .run();

  return { ok: true };
}

async function replaceClassStudents(
  classId: string,
  students: Array<{
    studentType: ClassStudentType;
    userId: string | null;
    intensiveRegistrationId: string | null;
  }>,
  maxCapacity: number,
  adminId: string,
) {
  const deduped: Array<{
    studentType: ClassStudentType;
    userId: string | null;
    intensiveRegistrationId: string | null;
  }> = [];
  const seen = new Set<string>();
  for (const s of students) {
    const key = studentKey(s);
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(s);
  }

  if (deduped.length > maxCapacity) {
    throw new Error(`Student count exceeds max capacity (${maxCapacity})`);
  }

  const userIds = deduped
    .filter((s) => s.studentType === "user" && s.userId)
    .map((s) => s.userId as string);
  const intensiveIds = deduped
    .filter(
      (s) =>
        s.studentType === "intensive_registration" && s.intensiveRegistrationId,
    )
    .map((s) => s.intensiveRegistrationId as string);

  const userRows = userIds.length
    ? await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          phoneNumber: users.phoneNumber,
        })
        .from(users)
        .where(inArray(users.id, userIds))
        .all()
    : [];
  const intensiveRows = intensiveIds.length
    ? await db
        .select({
          id: intensiveRegistrations.id,
          userId: intensiveRegistrations.userId,
          fullName: intensiveRegistrations.fullName,
          phoneNumber: intensiveRegistrations.phoneNumber,
        })
        .from(intensiveRegistrations)
        .where(inArray(intensiveRegistrations.id, intensiveIds))
        .all()
    : [];

  const usersById = new Map<
    string,
    { id: string; name: string; email: string; phoneNumber: string | null }
  >(userRows.map((u: any) => [u.id, u]));
  const intensiveById = new Map<
    string,
    {
      id: string;
      userId: string | null;
      fullName: string;
      phoneNumber: string | null;
    }
  >(intensiveRows.map((r: any) => [r.id, r]));

  // Dedupe by resolved user identity: if intensive registration belongs to a user already assigned as user, reject.
  const resolvedUserIds = new Set<string>(userIds);
  for (const s of deduped) {
    if (
      s.studentType === "intensive_registration" &&
      s.intensiveRegistrationId
    ) {
      const reg = intensiveById.get(s.intensiveRegistrationId);
      if (reg?.userId && resolvedUserIds.has(reg.userId)) {
        throw new Error(
          `Duplicate student: intensive registration ${reg.fullName} already matches an assigned user`,
        );
      }
      if (reg?.userId) resolvedUserIds.add(reg.userId);
    }
  }

  const now = new Date();
  await db
    .delete(classStudents)
    .where(eq(classStudents.classId, classId))
    .run();

  for (const s of deduped) {
    if (s.studentType === "user") {
      const u = usersById.get(s.userId as string);
      if (!u) throw new Error("One or more selected users were not found");
      await db
        .insert(classStudents)
        .values({
          id: makeId("clsstu"),
          classId,
          studentType: "user",
          userId: u.id,
          intensiveRegistrationId: null,
          studentName: u.name || u.email || "User",
          studentPhone: u.phoneNumber ?? null,
          studentEmail: u.email ?? null,
          assignedByAdminId: adminId,
          createdAt: now,
        })
        .run();
    } else {
      const reg = intensiveById.get(s.intensiveRegistrationId as string);
      if (!reg)
        throw new Error("One or more intensive registrations were not found");
      await db
        .insert(classStudents)
        .values({
          id: makeId("clsstu"),
          classId,
          studentType: "intensive_registration",
          userId: reg.userId ?? null,
          intensiveRegistrationId: reg.id,
          studentName: reg.fullName,
          studentPhone: reg.phoneNumber ?? null,
          studentEmail: null,
          assignedByAdminId: adminId,
          createdAt: now,
        })
        .run();
    }
  }
}

export async function listAssignableAdmins(): Promise<AssignableAdminOption[]> {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(inArray(users.role, ["admin", "owner"]))
    .orderBy(asc(users.name), asc(users.username))
    .all();

  return rows.map((r: any) => ({
    id: r.id,
    name: r.name || r.username || r.email || "Admin",
    username: r.username ?? null,
    email: r.email ?? null,
    role: r.role,
  }));
}

export async function listAssignableStudents(): Promise<
  AssignableStudentOption[]
> {
  const [userRows, intensiveRows] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
      })
      .from(users)
      .orderBy(asc(users.name), asc(users.email))
      .all(),
    db
      .select({
        id: intensiveRegistrations.id,
        userId: intensiveRegistrations.userId,
        fullName: intensiveRegistrations.fullName,
        phoneNumber: intensiveRegistrations.phoneNumber,
        batchNumber: intensiveRegistrations.batchNumber,
        createdAt: intensiveRegistrations.createdAt,
      })
      .from(intensiveRegistrations)
      .orderBy(
        desc(intensiveRegistrations.createdAt),
        asc(intensiveRegistrations.fullName),
      )
      .all(),
  ]);

  const options: AssignableStudentOption[] = [];
  for (const u of userRows) {
    if (u.role === "admin" || u.role === "owner") continue;
    options.push({
      key: `user:${u.id}`,
      studentType: "user",
      userId: u.id,
      intensiveRegistrationId: null,
      name: u.name || u.username || u.email || "User",
      phone: u.phoneNumber ?? null,
      email: u.email ?? null,
      batchNumber: null,
      sourceLabel: "User",
    });
  }

  for (const r of intensiveRows) {
    options.push({
      key: `intensive:${r.id}`,
      studentType: "intensive_registration",
      userId: r.userId ?? null,
      intensiveRegistrationId: r.id,
      name: r.fullName,
      phone: r.phoneNumber ?? null,
      email: null,
      batchNumber: r.batchNumber,
      sourceLabel: `Intensive Batch ${r.batchNumber}`,
    });
  }

  return options;
}

export async function getClassPreviewDetail(
  classId: string,
): Promise<ClassPreviewDetail | null> {
  "use cache";
  cacheTag(`class-preview:${classId}`, "class-preview");
  cacheLife("minutes");
  const row = await db
    .select({
      id: classes.id,
      name: classes.name,
      code: classes.code,
      description: classes.description,
      learningObjectives: classes.learningObjectives,
      programDurationValue: classes.programDurationValue,
      programDurationUnit: classes.programDurationUnit,
      startDate: classes.startDate,
      endDate: classes.endDate,
      maxStudentCapacity: classes.maxStudentCapacity,
      level: classes.level,
      status: classes.status,
      programId: classes.programId,
      batchId: classes.batchId,
      curriculumId: classes.curriculumId,
    })
    .from(classes)
    .where(eq(classes.id, classId))
    .get();
  if (!row) return null;

  const [program, batch, instructorRows, studentCountRow, curriculumRow] =
    await Promise.all([
      row.programId
        ? db
            .select({ name: intensivePrograms.name })
            .from(intensivePrograms)
            .where(eq(intensivePrograms.id, row.programId))
            .get()
        : Promise.resolve(null),
      row.batchId
        ? db
            .select({ name: batches.name })
            .from(batches)
            .where(eq(batches.id, row.batchId))
            .get()
        : Promise.resolve(null),
      db
        .select({ adminName: users.name, adminUsername: users.username })
        .from(classInstructors)
        .leftJoin(users, eq(classInstructors.adminUserId, users.id))
        .where(eq(classInstructors.classId, classId))
        .all(),
      db
        .select({ id: classStudents.id })
        .from(classStudents)
        .where(eq(classStudents.classId, classId))
        .all(),
      row.curriculumId
        ? db
            .select({
              id: curricula.id,
              name: curricula.name,
              description: curricula.description,
            })
            .from(curricula)
            .where(eq(curricula.id, row.curriculumId))
            .get()
        : Promise.resolve(null),
    ]);

  let curriculum: ClassPreviewDetail["curriculum"] = null;
  if (curriculumRow) {
    const modules = await db
      .select({
        id: learningModules.id,
        title: learningModules.title,
        description: learningModules.description,
        sequence: learningModules.sequence,
      })
      .from(learningModules)
      .where(eq(learningModules.curriculumId, curriculumRow.id))
      .orderBy(asc(learningModules.sequence), asc(learningModules.createdAt))
      .all();
    const moduleIds = modules.map((m: any) => m.id);
    const lessonRows =
      moduleIds.length > 0
        ? await db
            .select({
              id: lessons.id,
              moduleId: lessons.moduleId,
              title: lessons.title,
              content: lessons.content,
              sequence: lessons.sequence,
              estimatedMinutes: lessons.estimatedMinutes,
            })
            .from(lessons)
            .where(inArray(lessons.moduleId, moduleIds))
            .orderBy(asc(lessons.sequence), asc(lessons.createdAt))
            .all()
        : [];
    const lessonsByModule = new Map<string, typeof lessonRows>();
    for (const l of lessonRows) {
      const arr = lessonsByModule.get(l.moduleId) ?? [];
      arr.push(l);
      lessonsByModule.set(l.moduleId, arr);
    }
    curriculum = {
      id: curriculumRow.id,
      name: curriculumRow.name,
      description: curriculumRow.description ?? "",
      modules: modules.map((m: any) => ({
        id: m.id,
        title: m.title,
        description: m.description ?? "",
        sequence: m.sequence,
        lessons: (lessonsByModule.get(m.id) ?? []).map((l: any) => ({
          id: l.id,
          title: l.title,
          content: l.content ?? "",
          sequence: l.sequence,
          estimatedMinutes: l.estimatedMinutes ?? null,
        })),
      })),
    };
  }

  return {
    id: row.id,
    name: row.name,
    code: row.code,
    description: row.description ?? "",
    learningObjectives: row.learningObjectives ?? "",
    programDurationValue: row.programDurationValue,
    programDurationUnit: (row.programDurationUnit as "months") ?? "months",
    startDate: toIsoRequired(row.startDate),
    endDate: toIsoRequired(row.endDate),
    maxStudentCapacity: row.maxStudentCapacity,
    enrolledCount: studentCountRow.length,
    level: row.level as ClassLevel,
    status: row.status as ClassStatus,
    programName: program?.name ?? null,
    batchName: batch?.name ?? null,
    curriculum,
    instructorNames: instructorRows.map(
      (r: any) => r.adminName || r.adminUsername || "Instructor",
    ),
  };
}

export async function listUpcomingClassesForRegistration(): Promise<
  UpcomingClassOption[]
> {
  const rows = await db
    .select({
      id: classes.id,
      name: classes.name,
      code: classes.code,
      level: classes.level,
      startDate: classes.startDate,
      endDate: classes.endDate,
    })
    .from(classes)
    .where(eq(classes.status, "upcoming"))
    .orderBy(asc(classes.startDate), asc(classes.name))
    .all();

  return rows.map((r: (typeof rows)[number]) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    level: r.level as ClassLevel,
    startDate: toIsoRequired(r.startDate),
    endDate: toIsoRequired(r.endDate),
  }));
}
