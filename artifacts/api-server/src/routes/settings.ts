import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, adminSettingsTable } from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function getOrCreateSettings() {
  const [existing] = await db.select().from(adminSettingsTable);
  if (existing) return existing;
  const [created] = await db.insert(adminSettingsTable).values({}).returning();
  return created;
}

router.get("/settings", async (_req, res): Promise<void> => {
  const settings = await getOrCreateSettings();
  res.json(formatSettings(settings));
});

router.put("/settings", async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existing = await getOrCreateSettings();
  const updateData: Partial<typeof adminSettingsTable.$inferInsert> = {};
  if (parsed.data.adminPassword !== undefined) updateData.adminPassword = parsed.data.adminPassword;
  if (parsed.data.currentTheme !== undefined) updateData.currentTheme = parsed.data.currentTheme;
  if (parsed.data.copyProtectionEnabled !== undefined) updateData.copyProtectionEnabled = parsed.data.copyProtectionEnabled;
  if (parsed.data.githubAutoImportEnabled !== undefined) updateData.githubAutoImportEnabled = parsed.data.githubAutoImportEnabled;
  if (parsed.data.aiIdeEnabled !== undefined) updateData.aiIdeEnabled = parsed.data.aiIdeEnabled;
  if (parsed.data.aiModeratorEnabled !== undefined) updateData.aiModeratorEnabled = parsed.data.aiModeratorEnabled;
  if (parsed.data.aiInstructionsEnabled !== undefined) updateData.aiInstructionsEnabled = parsed.data.aiInstructionsEnabled;
  if (parsed.data.aiCommsEnabled !== undefined) updateData.aiCommsEnabled = parsed.data.aiCommsEnabled;
  if (parsed.data.aiAnimationsEnabled !== undefined) updateData.aiAnimationsEnabled = parsed.data.aiAnimationsEnabled;
  if (parsed.data.aiFailSafeEnabled !== undefined) updateData.aiFailSafeEnabled = parsed.data.aiFailSafeEnabled;
  if (parsed.data.aiSpeedTestEnabled !== undefined) updateData.aiSpeedTestEnabled = parsed.data.aiSpeedTestEnabled;
  if (parsed.data.aiThemeEnabled !== undefined) updateData.aiThemeEnabled = parsed.data.aiThemeEnabled;
  if (parsed.data.aiPaymentsEnabled !== undefined) updateData.aiPaymentsEnabled = parsed.data.aiPaymentsEnabled;
  if (parsed.data.aiAnalyticsEnabled !== undefined) updateData.aiAnalyticsEnabled = parsed.data.aiAnalyticsEnabled;
  if (parsed.data.aiCustomerSupportEnabled !== undefined) updateData.aiCustomerSupportEnabled = parsed.data.aiCustomerSupportEnabled;

  const [updated] = await db
    .update(adminSettingsTable)
    .set(updateData)
    .where(eq(adminSettingsTable.id, existing.id))
    .returning();
  res.json(formatSettings(updated));
});

function formatSettings(s: typeof adminSettingsTable.$inferSelect) {
  return {
    adminPassword: s.adminPassword,
    currentTheme: s.currentTheme,
    copyProtectionEnabled: s.copyProtectionEnabled,
    githubAutoImportEnabled: s.githubAutoImportEnabled,
    aiIdeEnabled: s.aiIdeEnabled,
    aiModeratorEnabled: s.aiModeratorEnabled,
    aiInstructionsEnabled: s.aiInstructionsEnabled,
    aiCommsEnabled: s.aiCommsEnabled,
    aiAnimationsEnabled: s.aiAnimationsEnabled,
    aiFailSafeEnabled: s.aiFailSafeEnabled,
    aiSpeedTestEnabled: s.aiSpeedTestEnabled,
    aiThemeEnabled: s.aiThemeEnabled,
    aiPaymentsEnabled: s.aiPaymentsEnabled,
    aiAnalyticsEnabled: s.aiAnalyticsEnabled,
    aiCustomerSupportEnabled: s.aiCustomerSupportEnabled,
  };
}

export default router;
