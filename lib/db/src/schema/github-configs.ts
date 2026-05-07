import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const githubConfigsTable = pgTable("github_configs", {
  id: serial("id").primaryKey(),
  dayOfWeek: text("day_of_week").notNull().unique(),
  githubUrl: text("github_url").notNull(),
  lastImportedAt: timestamp("last_imported_at", { withTimezone: true }),
});

export const insertGithubConfigSchema = createInsertSchema(githubConfigsTable).omit({ id: true });
export type InsertGithubConfig = z.infer<typeof insertGithubConfigSchema>;
export type GithubConfig = typeof githubConfigsTable.$inferSelect;
