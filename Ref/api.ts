import { z } from "zod";
import { defineApi, mutation, query } from "@app/sdk";

export type LearningDay = {
  date: string;
  xp: number;
  targetXp: number;
  missions: string[];
};

export type WishlistEntry = {
  id: number;
  name: string;
  age: number;
  phone: string;
  classId: string;
  referralCode: string;
  createdAt: string;
};

export const api = defineApi({
  subscribe: mutation({
    description: "Subscribe an email address to Mandarin learning tips from Mandaozi.",
    exposeToAgent: true,
    input: z.object({
      email: z.email().describe("Email address to subscribe"),
    }),
  }).returns<{ ok: boolean }>(),
  getLearningMonth: query({
    description: "List saved learning XP per day for one month, given as YYYY-MM.",
    exposeToAgent: true,
    input: z.object({
      month: z.string().regex(/^\d{4}-\d{2}$/).describe("Month as YYYY-MM"),
    }),
  }).returns<LearningDay[]>(),
  saveLearningDay: mutation({
    description: "Save the XP earned, daily XP target, and completed missions for one learning day (YYYY-MM-DD).",
    exposeToAgent: true,
    input: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Day as YYYY-MM-DD"),
      xp: z.number().int().min(0).max(1000).describe("XP earned that day"),
      targetXp: z.number().int().min(1).max(1000).describe("Maximum daily XP target"),
      missions: z.array(z.string().max(40)).max(20).describe("Completed mission ids"),
    }),
  }).returns<LearningDay>(),
  joinWishlist: mutation({
    description: "Add a person to the Mandarin intensive class wishlist with their name, age, WhatsApp number, chosen class, and optional referral code.",
    exposeToAgent: true,
    input: z.object({
      name: z.string().trim().min(2).max(100).describe("Full name"),
      age: z.number().int().min(5).max(100).describe("Age"),
      phone: z.string().regex(/^(\+62|62|0)8\d{7,12}$/).describe("WhatsApp number, e.g. 081234567890"),
      classId: z.enum(["pemula", "dasar", "menengah", "bingung"]).describe("Chosen class level"),
      referralCode: z.string().trim().max(30).describe("Optional referral code, empty when none"),
    }),
  }).returns<WishlistEntry>(),
  checkReferral: query({
    description: "Check whether a referral code exists.",
    exposeToAgent: false,
    input: z.object({ code: z.string().trim().min(1).max(30).describe("Referral code to check") }),
  }).returns<{ valid: boolean }>(),
});
