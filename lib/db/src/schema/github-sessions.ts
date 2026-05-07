import { pgTable, serial, varchar, text, jsonb, timestamp } from "drizzle-orm/pg-core";

export const githubSessions = pgTable("github_sessions", {
  id: serial("id").primaryKey(),
  day: varchar("day", { length: 10 }).notNull(),
  rawUrl: text("raw_url").notNull(),
  parsedConfigs: jsonb("parsed_configs"),
  status: text("status"),
  parsedAt: timestamp("parsed_at", { withTimezone: true }).defaultNow(),
});
