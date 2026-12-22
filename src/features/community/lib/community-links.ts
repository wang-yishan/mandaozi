import type { CommunityLinkDTO, CommunityLinkIcon } from "@mandaozi/shared";

export const MAX_COMMUNITY_LINKS = 6;

export const COMMUNITY_LINK_ICON_OPTIONS: {
  value: CommunityLinkIcon;
  labelKey: string;
  defaultLabel: string;
}[] = [
  { value: "discord", labelKey: "linkIcons.discord", defaultLabel: "Discord" },
  { value: "globe", labelKey: "linkIcons.website", defaultLabel: "Website" },
  { value: "message", labelKey: "linkIcons.chat", defaultLabel: "Chat" },
  { value: "book", labelKey: "linkIcons.resource", defaultLabel: "Resource" },
  { value: "video", labelKey: "linkIcons.video", defaultLabel: "Video" },
  { value: "link", labelKey: "linkIcons.other", defaultLabel: "Link" },
];

export function defaultLinkLabel(icon: CommunityLinkIcon): string {
  return (
    COMMUNITY_LINK_ICON_OPTIONS.find((option) => option.value === icon)
      ?.defaultLabel ?? "Link"
  );
}

export function communityLinkAnchorProps(link: CommunityLinkDTO) {
  return {
    href: link.url,
    target: "_blank" as const,
    rel: "noopener noreferrer",
    title: link.label,
    "aria-label": link.label,
  };
}
