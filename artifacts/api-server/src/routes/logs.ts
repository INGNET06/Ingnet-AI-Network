import { Router } from "express";
import { db } from "@workspace/db";
import { accessLogs } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/logs", async (req, res) => {
  const { action, limit } = req.query as { action?: string; limit?: string };
  const lim = limit ? Number(limit) : 100;
  const rows = action
    ? await db.select().from(accessLogs).where(eq(accessLogs.action, action)).orderBy(sql`created_at desc`).limit(lim)
    : await db.select().from(accessLogs).orderBy(sql`created_at desc`).limit(lim);
  res.json(rows);
});

router.post("/logs", async (req, res) => {
  const b = req.body as { action: string; userId?: number; deviceId?: string; success?: boolean; message?: string };
  const ip = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "";
  const ua = req.headers["user-agent"] || "";
  const [log] = await db.insert(accessLogs).values({
    action: b.action, userId: b.userId ?? null, deviceId: b.deviceId ?? null,
    ip, userAgent: ua, success: b.success ?? null, message: b.message ?? null,
  }).returning();
  res.status(201).json(log);
});

export default router;
