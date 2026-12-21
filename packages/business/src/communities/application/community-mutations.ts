import type { CreateCommunityInput } from "@mandaozi/shared";
import { createCommunitySchema } from "@mandaozi/shared";
import { isCommunityNameTaken } from "../domain/community-rules";
import type { CommunityReader, CommunityWriter } from "../ports";

export type CommunityMutationDeps = {
  reader: CommunityReader;
  writer: CommunityWriter;
};

export async function createCommunity(
  deps: CommunityMutationDeps,
  input: CreateCommunityInput,
) {
  const parsed = createCommunitySchema.parse(input);
  const existing = await deps.reader.listCommunities();
  if (isCommunityNameTaken(parsed.name, existing)) {
    throw new Error("That community name is already taken.");
  }
  return deps.writer.createCommunity(parsed);
}

export async function joinCommunity(
  deps: { writer: CommunityWriter },
  id: string,
) {
  return deps.writer.joinCommunity(id);
}

export async function leaveCommunity(
  deps: { writer: CommunityWriter },
  id: string,
) {
  return deps.writer.leaveCommunity(id);
}
