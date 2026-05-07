import { pgTable, serial, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";

export const extraKeys = pgTable("extra_keys", {
  id: serial("id").primaryKey(),
  day: varchar("day", { length: 10 }).notNull(),
  keyValue: text("key_value").notNull(),
  label: text("label").notNull(),
  password: text("password"),
  copyCount: integer("copy_count").default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  protocol: text("protocol"),
  sourceType: text("source_type").default("manual"),
});
