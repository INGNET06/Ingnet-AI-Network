import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, githubConfigsTable, vpnKeysTable } from "@workspace/db";
import { UpsertGithubConfigBody, ImportGithubKeysBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/github/configs", async (_req, res): Promise<void> => {
  const configs = await db.select().from(githubConfigsTable);
  res.json(configs.map(formatConfig));
});

router.post("/github/configs", async (req, res): Promise<void> => {
  const parsed = UpsertGithubConfigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existing = await db
    .select()
    .from(githubConfigsTable)
    .where(eq(githubConfigsTable.dayOfWeek, parsed.data.dayOfWeek));

  let config;
  if (existing.length > 0) {
    const [updated] = await db
      .update(githubConfigsTable)
      .set({ githubUrl: parsed.data.githubUrl })
      .where(eq(githubConfigsTable.dayOfWeek, parsed.data.dayOfWeek))
      .returning();
    config = updated;
  } else {
    const [created] = await db
      .insert(githubConfigsTable)
      .values({ dayOfWeek: parsed.data.dayOfWeek, githubUrl: parsed.data.githubUrl })
      .returning();
    config = created;
  }
  res.json(formatConfig(config));
});

router.post("/github/import", async (req, res): Promise<void> => {
  const parsed = ImportGithubKeysBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { dayOfWeek } = parsed.data;
  const [config] = await db
    .select()
    .from(githubConfigsTable)
    .where(eq(githubConfigsTable.dayOfWeek, dayOfWeek));

  if (!config) {
    res.status(404).json({ error: "No GitHub config for this day" });
    return;
  }

  try {
    const response = await fetch(config.githubUrl);
    if (!response.ok) {
      res.status(502).json({ error: "Failed to fetch from GitHub", imported: 0, skipped: 0, message: "GitHub fetch failed" });
      return;
    }
    const data = await response.json() as unknown;
    const keys = Array.isArray(data) ? data : (data as { keys?: unknown[] }).keys ?? [];
    let imported = 0;
    let skipped = 0;
    for (const item of keys) {
      const k = item as Record<string, unknown>;
      if (!k.configUrl && !k.config_url) { skipped++; continue; }
      try {
        await db.insert(vpnKeysTable).values({
          name: (k.name as string) ?? `${dayOfWeek} key`,
          protocol: (k.protocol as string) ?? "VLESS",
          configUrl: ((k.configUrl ?? k.config_url) as string),
          label: k.label as string | undefined,
          dayOfWeek,
          isActive: true,
          copyProtected: false,
        });
        imported++;
      } catch {
        skipped++;
      }
    }
    await db
      .update(githubConfigsTable)
      .set({ lastImportedAt: new Date() })
      .where(eq(githubConfigsTable.id, config.id));
    res.json({ imported, skipped, message: `Imported ${imported} keys, skipped ${skipped}` });
  } catch {
    res.status(500).json({ imported: 0, skipped: 0, message: "Import failed" });
  }
});

function formatConfig(c: typeof githubConfigsTable.$inferSelect) {
  return {
    id: c.id,
    dayOfWeek: c.dayOfWeek,
    githubUrl: c.githubUrl,
    lastImportedAt: c.lastImportedAt?.toISOString() ?? undefined,
  };
}

export default router;
