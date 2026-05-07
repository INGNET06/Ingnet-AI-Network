import { Router, type IRouter } from "express";
import { db, vpnKeysTable, vipCodesTable, keyCommentsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/analytics/overview", async (_req, res): Promise<void> => {
  const [keys, vipCodes, comments] = await Promise.all([
    db.select().from(vpnKeysTable),
    db.select().from(vipCodesTable),
    db.select().from(keyCommentsTable),
  ]);

  const keysByProtocol: Record<string, number> = {};
  const keysByDay: Record<string, number> = {};
  for (const k of keys) {
    keysByProtocol[k.protocol] = (keysByProtocol[k.protocol] || 0) + 1;
    keysByDay[k.dayOfWeek] = (keysByDay[k.dayOfWeek] || 0) + 1;
  }

  const activeVipCodes = vipCodes.filter(
    (v) => v.isActive && (!v.expiresAt || new Date(v.expiresAt) > new Date())
  ).length;

  const recentKeys = keys
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((k) => ({
      id: k.id,
      name: k.name,
      protocol: k.protocol,
      configUrl: k.configUrl,
      label: k.label ?? undefined,
      dayOfWeek: k.dayOfWeek,
      isActive: k.isActive,
      copyProtected: k.copyProtected,
      createdAt: k.createdAt.toISOString(),
    }));

  res.json({
    totalKeys: keys.length,
    totalVipCodes: vipCodes.length,
    activeVipCodes,
    keysByProtocol,
    keysByDay,
    recentKeys,
    totalComments: comments.length,
  });
});

export default router;
