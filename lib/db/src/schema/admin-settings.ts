import { pgTable, text, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const adminSettingsTable = pgTable("admin_settings", {
  id: serial("id").primaryKey(),
  adminPassword: text("admin_password").notNull().default("ingnet2026"),
  currentTheme: text("current_theme").notNull().default("default"),
  language: text("language").notNull().default("ru"),
  copyProtectionEnabled: boolean("copy_protection_enabled").notNull().default(false),
  githubAutoImportEnabled: boolean("github_auto_import_enabled").notNull().default(false),
  aiIdeEnabled: boolean("ai_ide_enabled").notNull().default(false),
  aiModeratorEnabled: boolean("ai_moderator_enabled").notNull().default(false),
  aiInstructionsEnabled: boolean("ai_instructions_enabled").notNull().default(false),
  aiCommsEnabled: boolean("ai_comms_enabled").notNull().default(false),
  aiAnimationsEnabled: boolean("ai_animations_enabled").notNull().default(false),
  aiFailSafeEnabled: boolean("ai_fail_safe_enabled").notNull().default(false),
  aiSpeedTestEnabled: boolean("ai_speed_test_enabled").notNull().default(false),
  aiThemeEnabled: boolean("ai_theme_enabled").notNull().default(false),
  aiPaymentsEnabled: boolean("ai_payments_enabled").notNull().default(false),
  aiAnalyticsEnabled: boolean("ai_analytics_enabled").notNull().default(false),
  aiCustomerSupportEnabled: boolean("ai_customer_support_enabled").notNull().default(false),
  aiChatEnabled: boolean("ai_chat_enabled").notNull().default(false),
  aiProviderType: text("ai_provider_type").notNull().default("openai"),
  aiApiKey: text("ai_api_key"),
  aiApiBaseUrl: text("ai_api_base_url"),
  aiModel: text("ai_model").notNull().default("gpt-4o-mini"),
});

export const insertAdminSettingsSchema = createInsertSchema(adminSettingsTable).omit({ id: true });
export type InsertAdminSettings = z.infer<typeof insertAdminSettingsSchema>;
export type AdminSettings = typeof adminSettingsTable.$inferSelect;
