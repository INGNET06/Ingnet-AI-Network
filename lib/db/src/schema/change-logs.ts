import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const changeLogs = pgTable("change_logs", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  createdBy: text("created_by").default("admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
