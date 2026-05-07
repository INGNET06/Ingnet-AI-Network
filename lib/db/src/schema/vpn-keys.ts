import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vpnKeysTable = pgTable("vpn_keys", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  protocol: text("protocol").notNull().default("VLESS"),
  configUrl: text("config_url").notNull(),
  label: text("label"),
  dayOfWeek: text("day_of_week").notNull().default("all"),
  isActive: boolean("is_active").notNull().default(true),
  copyProtected: boolean("copy_protected").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertVpnKeySchema = createInsertSchema(vpnKeysTable).omit({ id: true, createdAt: true });
export type InsertVpnKey = z.infer<typeof insertVpnKeySchema>;
export type VpnKey = typeof vpnKeysTable.$inferSelect;
