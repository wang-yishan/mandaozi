import { z } from "zod";
import type { CommunityFocus, CommunityLanguage } from "../types/community";

export const communityFocusValues = [
  "speaking",
  "hsk",
  "culture",
  "writing",
  "beginner",
  "vocabulary",
] as const satisfies readonly CommunityFocus[];

export const communityLanguageValues = [
  "id",
  "en",
  "zh",
] as const satisfies readonly CommunityLanguage[];

export const communityLinkIconValues = [
  "discord",
  "globe",
  "message",
  "book",
  "video",
  "link",
] as const;

const httpUrlSchema = z
  .string()
  .trim()
  .min(1, "Link URL is required.")
  .max(300, "Link URL is too long.")
  .url("Enter a valid URL.")
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "Only http(s) links are allowed.");

export const communityLinkSchema = z.object({
  label: z.string().trim().min(1, "Link label is required.").max(40),
  url: httpUrlSchema,
  icon: z.enum(communityLinkIconValues).default("link"),
});

export type CommunityLinkInput = z.input<typeof communityLinkSchema>;

export const createCommunitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Clan name must be at least 3 characters.")
    .max(48),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(160),
  rules: z
    .array(z.string().trim().min(2, "A clan rule cannot be empty.").max(140))
    .min(1, "Add at least one rule."),
  contact: z.object({
    email: z.string().trim().email("Enter a valid email address."),
    phone: z.string().trim().max(30).optional().default(""),
  }),
  founders: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Founder name is required.").max(60),
        role: z.string().trim().max(40).optional().default(""),
      }),
    )
    .optional()
    .default([]),
  focus: z
    .array(z.enum(communityFocusValues))
    .min(1)
    .max(3)
    .default(["speaking"]),
  languages: z
    .array(z.enum(communityLanguageValues))
    .min(1, "Select at least one language.")
    .max(3)
    .default(["id"]),
  about: z.string().trim().max(500).optional().default(""),
  links: z.array(communityLinkSchema).max(6).optional().default([]),
});

export type CreateCommunityInput = z.input<typeof createCommunitySchema>;
export type CreateCommunityValues = z.output<typeof createCommunitySchema>;

export const createDiscussionSchema = z.object({
  title: z.string().trim().min(3, "Title is too short.").max(100),
  body: z.string().trim().min(3, "Write a bit more.").max(1000),
});

export type CreateDiscussionInput = z.input<typeof createDiscussionSchema>;

export const replySchema = z.object({
  body: z.string().trim().min(1, "Reply cannot be empty.").max(500),
});

export type ReplyInput = z.input<typeof replySchema>;
