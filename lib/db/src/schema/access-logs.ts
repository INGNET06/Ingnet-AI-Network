import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const accessLogs = pgTable("access_logs", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  userId: integer("user_id"),
  deviceId: text("device_id"),
  ip: text("ip"),
  userAgent: text("user_agent"),
  success: boolean("success"),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
