import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const adminPatches = pgTable("admin_patches", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  name: text("name").notNull(),
  filePath: text("file_path"),
  prevContent: text("prev_content"),
  newContent: text("new_content"),
  isApplied: boolean("is_applied").default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
