import type { CreateDiscussionInput, ReplyInput } from "@mandaozi/shared";
import { createDiscussionSchema, replySchema } from "@mandaozi/shared";
import type { DiscussionReader, DiscussionWriter } from "../ports";

export type DiscussionDeps = {
  reader: DiscussionReader;
  writer: DiscussionWriter;
};

export async function listDiscussions(
  deps: Pick<DiscussionDeps, "reader">,
  communityId: string,
) {
  return deps.reader.listDiscussions(communityId);
}

export async function createDiscussion(
  deps: DiscussionDeps,
  command: { communityId: string; input: CreateDiscussionInput },
) {
  const parsed = createDiscussionSchema.parse(command.input);
  return deps.writer.createDiscussion(command.communityId, parsed);
}

export async function toggleDiscussionLike(
  deps: Pick<DiscussionDeps, "writer">,
  discussionId: string,
) {
  return deps.writer.toggleDiscussionLike(discussionId);
}

export async function toggleDiscussionSave(
  deps: Pick<DiscussionDeps, "writer">,
  discussionId: string,
) {
  return deps.writer.toggleDiscussionSave(discussionId);
}

export async function addReply(
  deps: Pick<DiscussionDeps, "writer">,
  command: { discussionId: string; input: ReplyInput },
) {
  const parsed = replySchema.parse(command.input);
  return deps.writer.addReply(command.discussionId, parsed);
}
