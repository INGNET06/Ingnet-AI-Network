import { Router } from "express";
import { db } from "@workspace/db";
import { extraKeys, vipUsers, vipKeys, accessLogs } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router = Router();

router.get("/analytics", async (_req, res) => {
  const [keysCount] = await db.select({ count: sql<number>`count(*)` }).from(extraKeys);
  const [vipCount] = await db.select({ count: sql<number>`count(*)` }).from(vipUsers);
  const [vipKeysCount] = await db.select({ count: sql<number>`count(*)` }).from(vipKeys);

  const protocolRows = await db.select({
    protocol: extraKeys.protocol,
    count: sql<number>`count(*)`,
  }).from(extraKeys).groupBy(extraKeys.protocol);

  const dayRows = await db.select({
    day: extraKeys.day,
    count: sql<number>`count(*)`,
  }).from(extraKeys).groupBy(extraKeys.day);

  const recentKeys = await db.select().from(extraKeys).orderBy(sql`created_at desc`).limit(5);

  const [adminAttempts] = await db.select({ count: sql<number>`count(*)` }).from(accessLogs).where(eq(accessLogs.action, "admin_login"));
  const [vipLogins] = await db.select({ count: sql<number>`count(*)` }).from(accessLogs).where(eq(accessLogs.action, "vip_login"));
  const [tokenExhaustions] = await db.select({ count: sql<number>`count(*)` }).from(accessLogs).where(eq(accessLogs.action, "ai_token_exhausted"));

  const keysByProtocol: Record<string, number> = {};
  for (const r of protocolRows) keysByProtocol[r.protocol ?? "unknown"] = Number(r.count);

  const keysByDay: Record<string, number> = {};
  for (const r of dayRows) keysByDay[r.day] = Number(r.count);

  res.json({
    totalKeys: Number(keysCount.count),
    totalVipUsers: Number(vipCount.count),
    totalVipKeys: Number(vipKeysCount.count),
    keysByProtocol,
    keysByDay,
    recentKeys,
    adminAttempts: Number(adminAttempts.count),
    vipLogins: Number(vipLogins.count),
    tokenExhaustions: Number(tokenExhaustions.count),
  });
});

export default router;
