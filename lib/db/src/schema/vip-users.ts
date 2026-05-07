import { pgTable, serial, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const vipUsers = pgTable("vip_users", {
  id: serial("id").primaryKey(),
  nickname: text("nickname").notNull(),
  telegram: text("telegram"),
  code: text("code").unique().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  deviceId: text("device_id").unique(),
  isDeviceBound: boolean("is_device_bound").default(false),
  referralCode: text("referral_code").unique(),
  loginCount: integer("login_count").default(0),
  keyCount: integer("key_count").default(0),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
