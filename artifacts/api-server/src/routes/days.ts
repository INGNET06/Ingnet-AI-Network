import { Router } from "express";
import { db } from "@workspace/db";
import { daysConfig } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

router.get("/days", async (_req, res) => {
  const rows = await db.select().from(daysConfig).orderBy(daysConfig.id);
  const map = new Map(rows.map((r) => [r.day, r]));
  const result = DAYS.map((d) => map.get(d) ?? { id: 0, day: d, githubUrl: null, updatedAt: null });
  res.json(result);
});

router.put("/days/:day", async (req, res) => {
  const { day } = req.params;
  const { githubUrl } = req.body as { githubUrl?: string | null };
  const existing = await db.select().from(daysConfig).where(eq(daysConfig.day, day)).limit(1);
  if (existing.length > 0) {
    const [updated] = await db
      .update(daysConfig)
      .set({ githubUrl: githubUrl ?? null, updatedAt: new Date() })
      .where(eq(daysConfig.day, day))
      .returning();
    res.json(updated);
    return;
  }
  const [inserted] = await db
    .insert(daysConfig)
    .values({ day, githubUrl: githubUrl ?? null })
    .returning();
  res.json(inserted);
});

export default router;
