import { Router } from "express";
import { db } from "@workspace/db";
import { vipUsers, vipKeys, accessLogs } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.post("/vip/login", async (req, res) => {
  const { code, deviceId } = req.body as { code: string; deviceId: string };
  const ip = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "";
  const ua = req.headers["user-agent"] || "";

  const [user] = await db.select().from(vipUsers).where(eq(vipUsers.code, code)).limit(1);
  if (!user) {
    await db.insert(accessLogs).values({ action: "vip_login", success: false, message: "INVALID_CODE", ip, userAgent: ua, deviceId });
    res.json({ ok: false, error: "INVALID_CODE" });
    return;
  }
  if (user.expiresAt && new Date(user.expiresAt) < new Date()) {
    await db.insert(accessLogs).values({ action: "vip_login", userId: user.id, success: false, message: "EXPIRED", ip, userAgent: ua, deviceId });
    res.json({ ok: false, error: "EXPIRED" });
    return;
  }
  if (user.isDeviceBound && user.deviceId && user.deviceId !== deviceId) {
    await db.insert(accessLogs).values({ action: "vip_login", userId: user.id, success: false, message: "DEVICE_BLOCKED", ip, userAgent: ua, deviceId });
    res.json({ ok: false, error: "DEVICE_BLOCKED" });
    return;
  }

  const updates: Record<string, unknown> = {
    loginCount: sql`login_count + 1`,
    lastLoginAt: new Date(),
  };
  if (!user.isDeviceBound && !user.deviceId) {
    updates.deviceId = deviceId;
    updates.isDeviceBound = true;
  }
  const [updated] = await db.update(vipUsers).set(updates).where(eq(vipUsers.id, user.id)).returning();
  await db.insert(accessLogs).values({ action: "vip_login", userId: user.id, success: true, message: "OK", ip, userAgent: ua, deviceId });
  res.json({ ok: true, user: updated });
});

router.get("/vip/users", async (_req, res) => {
  const rows = await db.select().from(vipUsers).orderBy(vipUsers.createdAt);
  res.json(rows);
});

router.post("/vip/users", async (req, res) => {
  const b = req.body as { nickname: string; code: string; telegram?: string; expiresAt?: string };
  const referralCode = "REF-" + Math.random().toString(36).substring(2, 10).toUpperCase();
  const [u] = await db.insert(vipUsers).values({
    nickname: b.nickname, code: b.code, telegram: b.telegram ?? null,
    expiresAt: b.expiresAt ? new Date(b.expiresAt) : null, referralCode,
  }).returning();
  res.status(201).json(u);
});

router.patch("/vip/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const b = req.body as { nickname?: string; telegram?: string | null; expiresAt?: string | null };
  const up: Record<string, unknown> = {};
  if (b.nickname !== undefined) up.nickname = b.nickname;
  if ("telegram" in b) up.telegram = b.telegram ?? null;
  if ("expiresAt" in b) up.expiresAt = b.expiresAt ? new Date(b.expiresAt) : null;
  const [u] = await db.update(vipUsers).set(up).where(eq(vipUsers.id, id)).returning();
  res.json(u);
});

router.delete("/vip/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(vipKeys).where(eq(vipKeys.userId, id));
  await db.delete(vipUsers).where(eq(vipUsers.id, id));
  res.json({ ok: true });
});

router.patch("/vip/users/:id/unbind", async (req, res) => {
  const id = Number(req.params.id);
  await db.update(vipUsers).set({ deviceId: null, isDeviceBound: false }).where(eq(vipUsers.id, id));
  res.json({ ok: true, message: "Device unbound" });
});

router.get("/vip/keys", async (req, res) => {
  const userId = req.query.userId ? Number(req.query.userId) : undefined;
  const rows = userId
    ? await db.select().from(vipKeys).where(eq(vipKeys.userId, userId)).orderBy(vipKeys.createdAt)
    : await db.select().from(vipKeys).orderBy(vipKeys.createdAt);
  res.json(rows);
});

router.post("/vip/keys", async (req, res) => {
  const b = req.body as { userId: number; keyValue: string; label: string; protocol?: string };
  const [k] = await db.insert(vipKeys).values({ userId: b.userId, keyValue: b.keyValue, label: b.label, protocol: b.protocol ?? null }).returning();
  await db.update(vipUsers).set({ keyCount: sql`key_count + 1` }).where(eq(vipUsers.id, b.userId));
  res.status(201).json(k);
});

router.delete("/vip/keys/:id", async (req, res) => {
  await db.delete(vipKeys).where(eq(vipKeys.id, Number(req.params.id)));
  res.json({ ok: true });
});

export default router;
