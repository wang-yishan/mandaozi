import type { EventReader, EventWriter } from "../ports";

export type EventDeps = {
  reader: EventReader;
  writer: EventWriter;
};

export async function listEvents(
  deps: Pick<EventDeps, "reader">,
  communityId: string,
) {
  return deps.reader.listEvents(communityId);
}

export async function toggleEventGoing(
  deps: Pick<EventDeps, "writer">,
  eventId: string,
) {
  return deps.writer.toggleEventGoing(eventId);
}
