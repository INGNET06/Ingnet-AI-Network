import { Router } from "express";
import { db } from "@workspace/db";
import { changeLogs } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/changelogs", async (_req, res) => {
  const rows = await db.select().from(changeLogs).orderBy(sql`created_at desc`).limit(50);
  res.json(rows);
});

router.post("/changelogs", async (req, res) => {
  const { description } = req.body as { description: string };
  const [log] = await db.insert(changeLogs).values({ description }).returning();
  res.status(201).json(log);
});

export default router;
