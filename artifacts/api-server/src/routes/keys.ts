import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, vpnKeysTable } from "@workspace/db";
import {
  ListKeysQueryParams,
  CreateKeyBody,
  GetKeyParams,
  UpdateKeyParams,
  DeleteKeyParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

function getTodayDow(): string {
  return DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
}

router.get("/keys/today", async (req, res): Promise<void> => {
  const today = getTodayDow();
  const keys = await db
    .select()
    .from(vpnKeysTable)
    .where(
      sql`(${vpnKeysTable.dayOfWeek} = ${today} OR ${vpnKeysTable.dayOfWeek} = 'all') AND ${vpnKeysTable.isActive} = true`
    );
  res.json(keys.map(formatKey));
});

router.get("/keys/summary", async (_req, res): Promise<void> => {
  const keys = await db.select().from(vpnKeysTable);
  const byProtocol: Record<string, number> = {};
  const byDay: Record<string, number> = {};
  let activeCount = 0;
  for (const k of keys) {
    byProtocol[k.protocol] = (byProtocol[k.protocol] || 0) + 1;
    byDay[k.dayOfWeek] = (byDay[k.dayOfWeek] || 0) + 1;
    if (k.isActive) activeCount++;
  }
  res.json({ total: keys.length, byProtocol, byDay, activeCount });
});

router.get("/keys", async (req, res): Promise<void> => {
  const parsed = ListKeysQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { day, protocol } = parsed.data;
  let query = db.select().from(vpnKeysTable).$dynamic();
  const conditions = [];
  if (day && day !== "all") {
    conditions.push(sql`${vpnKeysTable.dayOfWeek} = ${day}`);
  }
  if (protocol) {
    conditions.push(sql`${vpnKeysTable.protocol} = ${protocol}`);
  }
  if (conditions.length > 0) {
    const combined = conditions.reduce((a, b) => sql`${a} AND ${b}`);
    query = query.where(combined);
  }
  const keys = await query;
  res.json(keys.map(formatKey));
});

router.post("/keys", async (req, res): Promise<void> => {
  const parsed = CreateKeyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [key] = await db
    .insert(vpnKeysTable)
    .values({
      name: parsed.data.name,
      protocol: parsed.data.protocol,
      configUrl: parsed.data.configUrl,
      label: parsed.data.label,
      dayOfWeek: parsed.data.dayOfWeek,
      isActive: parsed.data.isActive ?? true,
      copyProtected: parsed.data.copyProtected ?? false,
    })
    .returning();
  res.status(201).json(formatKey(key));
});

router.get("/keys/:id", async (req, res): Promise<void> => {
  const params = GetKeyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [key] = await db.select().from(vpnKeysTable).where(eq(vpnKeysTable.id, params.data.id));
  if (!key) {
    res.status(404).json({ error: "Key not found" });
    return;
  }
  res.json(formatKey(key));
});

router.put("/keys/:id", async (req, res): Promise<void> => {
  const params = UpdateKeyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateKeyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [key] = await db
    .update(vpnKeysTable)
    .set({
      name: parsed.data.name,
      protocol: parsed.data.protocol,
      configUrl: parsed.data.configUrl,
      label: parsed.data.label,
      dayOfWeek: parsed.data.dayOfWeek,
      isActive: parsed.data.isActive ?? true,
      copyProtected: parsed.data.copyProtected ?? false,
    })
    .where(eq(vpnKeysTable.id, params.data.id))
    .returning();
  if (!key) {
    res.status(404).json({ error: "Key not found" });
    return;
  }
  res.json(formatKey(key));
});

router.delete("/keys/:id", async (req, res): Promise<void> => {
  const params = DeleteKeyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [key] = await db.delete(vpnKeysTable).where(eq(vpnKeysTable.id, params.data.id)).returning();
  if (!key) {
    res.status(404).json({ error: "Key not found" });
    return;
  }
  res.sendStatus(204);
});

function formatKey(k: typeof vpnKeysTable.$inferSelect) {
  return {
    id: k.id,
    name: k.name,
    protocol: k.protocol,
    configUrl: k.configUrl,
    label: k.label ?? undefined,
    dayOfWeek: k.dayOfWeek,
    isActive: k.isActive,
    copyProtected: k.copyProtected,
    createdAt: k.createdAt.toISOString(),
  };
}

export default router;
