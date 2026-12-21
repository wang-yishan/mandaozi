import type { CommunityDTO, CommunityListFilter } from "@mandaozi/shared";

export function normalizeCommunityName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isCommunityNameTaken(
  name: string,
  existing: Pick<CommunityDTO, "name">[],
): boolean {
  const needle = normalizeCommunityName(name);
  return existing.some((c) => normalizeCommunityName(c.name) === needle);
}

export function filterCommunities(
  communities: CommunityDTO[],
  filter: CommunityListFilter,
): CommunityDTO[] {
  const q = filter.search?.trim().toLowerCase() ?? "";
  const focus = filter.focus ?? "all";
  return communities.filter((c) => {
    const matchesFocus = focus === "all" || c.focus.includes(focus);
    if (!matchesFocus) return false;
    if (!q) return true;
    const hay =
      `${c.name} ${c.tag} ${c.description} ${c.focus.join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
}

export function sortCommunities(communities: CommunityDTO[]): CommunityDTO[] {
  return [...communities].sort((a, b) => {
    if (a.joined !== b.joined) return a.joined ? -1 : 1;
    return b.memberCount - a.memberCount;
  });
}
