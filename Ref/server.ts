import { defineHandlers, sql } from "@app/server";
import { api, type LearningDay, type WishlistEntry } from "./api";

type LearningDayRow = {
  date: string;
  xp: number;
  target_xp: number;
  missions: string;
};

const toLearningDay = (row: LearningDayRow): LearningDay => {
  let missions: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.missions);
    if (Array.isArray(parsed)) missions = parsed.filter((m): m is string => typeof m === "string");
  } catch { /* misi tersimpan tidak terbaca, anggap kosong */ }
  return { date: row.date, xp: row.xp, targetXp: row.target_xp, missions };
};

type WishlistRow = {
  id: number;
  name: string;
  age: number;
  phone: string;
  class_id: string;
  referral_code: string;
  created_at: string;
};

const toWishlistEntry = (row: WishlistRow): WishlistEntry => ({
  id: row.id,
  name: row.name,
  age: row.age,
  phone: row.phone,
  classId: row.class_id,
  referralCode: row.referral_code,
  createdAt: row.created_at.endsWith("Z") ? row.created_at : `${row.created_at.replace(" ", "T")}Z`,
});

export const handlers = defineHandlers(api, {
  async subscribe({ email }, { db }) {
    const normalized = email.trim().toLowerCase();
    await db.run(
      sql`INSERT INTO subscribers (email) VALUES (${normalized}) ON CONFLICT (email) DO NOTHING`,
    );
    return { ok: true };
  },
  async getLearningMonth({ month }, { db }) {
    const [year, mon] = month.split("-").map(Number);
    const next = mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
    const rows = await db.all<LearningDayRow>(
      sql`SELECT date, xp, target_xp, missions FROM learning_days
          WHERE date >= ${`${month}-01`} AND date < ${next}
          ORDER BY date`,
    );
    return rows.map(toLearningDay);
  },
  async saveLearningDay({ date, xp, targetXp, missions }, { db }) {
    const row = await db.first<LearningDayRow>(
      sql`INSERT INTO learning_days (date, xp, target_xp, missions)
          VALUES (${date}, ${xp}, ${targetXp}, ${JSON.stringify(missions)})
          ON CONFLICT (date) DO UPDATE SET
            xp = excluded.xp,
            target_xp = excluded.target_xp,
            missions = excluded.missions,
            updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
          RETURNING date, xp, target_xp, missions`,
    );
    return toLearningDay(row!);
  },
  async joinWishlist({ name, age, phone, classId, referralCode }, { db }) {
    const code = referralCode.trim().toUpperCase();
    let validCode = "";
    if (code) {
      const ref = await db.first<{ code: string }>(
        sql`SELECT code FROM referral_codes WHERE code = ${code}`,
      );
      if (ref) validCode = code;
    }
    const row = await db.first<WishlistRow>(
      sql`INSERT INTO wishlist_entries (name, age, phone, class_id, referral_code)
          VALUES (${name}, ${age}, ${phone}, ${classId}, ${validCode}) RETURNING *`,
    );
    return toWishlistEntry(row!);
  },
  async checkReferral({ code }, { db }) {
    const row = await db.first<{ code: string }>(
      sql`SELECT code FROM referral_codes WHERE code = ${code.trim().toUpperCase()}`,
    );
    return { valid: row !== null };
  },
});
