import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { users, adminUsers } from "../src/db/schema";

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim() || "admin";

  const u = await db
    .select({ id: users.id, username: users.username })
    .from(users)
    .where(eq(users.username, username))
    .get();

  if (u) {
    await db
      .update(users)
      .set({ mustChangePassword: false, updatedAt: new Date() })
      .where(eq(users.id, u.id))
      .run();
    console.log(`[fix] users.must_change_password=false for username="${username}" (id=${u.id})`);
  } else {
    console.log(`[fix] no user row found in users table for username="${username}"`);
  }

  const res = await db
    .update(adminUsers)
    .set({ mustChangePassword: false, updatedAt: new Date() })
    .where(eq(adminUsers.username, username))
    .run();

  console.log(`[fix] admin_users.must_change_password=false updated (best effort) for username="${username}"`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
