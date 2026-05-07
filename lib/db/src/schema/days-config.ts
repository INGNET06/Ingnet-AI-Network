import { pgTable, serial, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const daysConfig = pgTable("days_config", {
  id: serial("id").primaryKey(),
  day: varchar("day", { length: 10 }).unique().notNull(),
  githubUrl: text("github_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
