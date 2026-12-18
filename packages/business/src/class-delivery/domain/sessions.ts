export interface ScheduleCreateInput {
  classId: string;
  title: string;
  dayOfWeek?: number | null;
  startTime?: string | null;
  endTime?: string | null;
  timezone?: string;
  meetingUrl?: string | null;
}

export function buildScheduleRow(
  input: ScheduleCreateInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    classId: input.classId,
    title: input.title.trim(),
    dayOfWeek: input.dayOfWeek ?? null,
    startTime: input.startTime ?? null,
    endTime: input.endTime ?? null,
    timezone: input.timezone ?? "Asia/Jakarta",
    meetingUrl: input.meetingUrl ?? null,
    isActive: true,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export interface SessionCreateInput {
  classId: string;
  scheduleId?: string | null;
  title: string;
  startsAt: string;
  endsAt: string;
  meetingUrl?: string | null;
  status?: string;
  notes?: string;
}

export function buildSessionRow(
  input: SessionCreateInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    classId: input.classId,
    scheduleId: input.scheduleId ?? null,
    title: input.title.trim(),
    startsAt: new Date(input.startsAt),
    endsAt: new Date(input.endsAt),
    meetingUrl: input.meetingUrl ?? null,
    status: input.status ?? "scheduled",
    notes: input.notes ?? "",
    createdAt: input.now,
    updatedAt: input.now,
  };
}
