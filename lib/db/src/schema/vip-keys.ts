import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { vipUsers } from "./vip-users";

export const vipKeys = pgTable("vip_keys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => vipUsers.id),
  keyValue: text("key_value").notNull(),
  label: text("label").notNull(),
  copyCount: integer("copy_count").default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  protocol: text("protocol"),
});
