import { pgTable, serial, varchar, jsonb } from "drizzle-orm/pg-core";

export const adminSettings = pgTable("admin_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).unique().notNull(),
  value: jsonb("value").notNull(),
});
