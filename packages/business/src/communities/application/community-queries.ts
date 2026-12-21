import type { CommunityListFilter } from "@mandaozi/shared";
import { filterCommunities, sortCommunities } from "../domain/community-rules";
import type { CommunityReader } from "../ports";

export type CommunityQueryDeps = {
  reader: CommunityReader;
};

export async function listCommunities(
  deps: CommunityQueryDeps,
  filter: CommunityListFilter = {},
) {
  const items = await deps.reader.listCommunities(filter);
  return sortCommunities(filterCommunities(items, filter));
}

export async function getCommunity(deps: CommunityQueryDeps, id: string) {
  return deps.reader.getCommunity(id);
}

export async function listCommunityMembers(
  deps: CommunityQueryDeps,
  communityId: string,
) {
  return deps.reader.listMembers(communityId);
}
