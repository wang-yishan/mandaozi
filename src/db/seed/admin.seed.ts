import { hashAdminPassword } from "../../lib/admin-auth";
import { db } from "../index";
import { adminUsers } from "../schema";

export function seedAdminUsers() {
  const now = new Date();
  const rows = [
    {
      id: "admin-owner-default",
      username: "admin",
      passwordHash: hashAdminPassword("1234"),
      displayName: "Owner",
      role: "owner",
      mustChangePassword: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const row of rows) {
    db.insert(adminUsers)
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
  }

  return { adminUsers: rows.length };
}
