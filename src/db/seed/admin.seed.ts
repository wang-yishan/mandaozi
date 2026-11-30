import { hashAdminPassword } from "../../lib/admin-auth";
import { db } from "../index";
import { adminUsers, userProfiles, userProgress, users } from "../schema";

export async function seedAdminUsers() {
  const now = new Date();
  const passwordHash = hashAdminPassword("1234");
  const rows = [
    {
      id: "admin-owner-default",
      username: "admin",
      passwordHash,
      displayName: "Owner",
      role: "owner",
      mustChangePassword: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const row of rows) {
    await db
      .insert(adminUsers)
      .values(row)
      .onConflictDoUpdate({
        target: adminUsers.username,
        set: {
          passwordHash: row.passwordHash,
          displayName: row.displayName,
          role: row.role,
          mustChangePassword: row.mustChangePassword,
          updatedAt: row.updatedAt,
        },
      })
      .run();

    const email = `${row.username}@admin.mandaozi.local`;
    await db
      .insert(users)
      .values({
        id: row.id,
        name: row.displayName,
        email,
        emailVerified: true,
        username: row.username,
        role: row.role,
        mustChangePassword: row.mustChangePassword,
        passwordHash: row.passwordHash,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          name: row.displayName,
          username: row.username,
          role: row.role,
          mustChangePassword: row.mustChangePassword,
          passwordHash: row.passwordHash,
          updatedAt: row.updatedAt,
        },
      })
      .run();

    await db
      .insert(userProfiles)
      .values({ userId: row.id, updatedAt: row.updatedAt })
      .onConflictDoNothing()
      .run();

    await db
      .insert(userProgress)
      .values({ userId: row.id, updatedAt: row.updatedAt })
      .onConflictDoNothing()
      .run();
  }

  return { adminUsers: rows.length };
}
