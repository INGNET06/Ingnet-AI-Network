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
  const d = parsed.data;
  const updateData: Partial<typeof adminSettingsTable.$inferInsert> = {};

  const boolFields = [
    "copyProtectionEnabled", "githubAutoImportEnabled",
    "aiIdeEnabled", "aiModeratorEnabled", "aiInstructionsEnabled", "aiCommsEnabled",
    "aiAnimationsEnabled", "aiFailSafeEnabled", "aiSpeedTestEnabled", "aiThemeEnabled",
    "aiPaymentsEnabled", "aiAnalyticsEnabled", "aiCustomerSupportEnabled", "aiChatEnabled",
  ] as const;

  const strFields = [
    "adminPassword", "currentTheme", "language",
    "aiProviderType", "aiApiKey", "aiApiBaseUrl", "aiModel",
  ] as const;

  boolFields.forEach((f) => { if (d[f] !== undefined) (updateData as Record<string, unknown>)[f] = d[f]; });
  strFields.forEach((f) => { if (d[f] !== undefined) (updateData as Record<string, unknown>)[f] = d[f]; });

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
    language: s.language,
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
    aiChatEnabled: s.aiChatEnabled,
    aiProviderType: s.aiProviderType,
    aiApiKey: s.aiApiKey,
    aiApiBaseUrl: s.aiApiBaseUrl,
    aiModel: s.aiModel,
  };
}

export default router;
