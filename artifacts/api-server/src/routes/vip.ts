import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, vipCodesTable } from "@workspace/db";
import {
  VerifyVipCodeBody,
  CreateVipCodeBody,
  DeleteVipCodeParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/vip/verify", async (req, res): Promise<void> => {
  const parsed = VerifyVipCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { code, deviceId } = parsed.data;
  const [vip] = await db.select().from(vipCodesTable).where(eq(vipCodesTable.code, code));
  if (!vip || !vip.isActive) {
    res.json({ valid: false, message: "Invalid or inactive VIP code" });
    return;
  }
  if (vip.expiresAt && new Date(vip.expiresAt) < new Date()) {
    res.json({ valid: false, message: "VIP code has expired" });
    return;
  }
  if (vip.deviceId && vip.deviceId !== deviceId) {
    res.json({ valid: false, message: "VIP code is bound to another device" });
    return;
  }
  if (!vip.deviceId) {
    await db.update(vipCodesTable).set({ deviceId }).where(eq(vipCodesTable.id, vip.id));
  }
  res.json({
    valid: true,
    expiresAt: vip.expiresAt?.toISOString() ?? undefined,
    message: "VIP code verified successfully",
  });
});

router.get("/vip", async (_req, res): Promise<void> => {
  const codes = await db.select().from(vipCodesTable);
  res.json(codes.map(formatCode));
});

router.post("/vip", async (req, res): Promise<void> => {
  const parsed = CreateVipCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [code] = await db
    .insert(vipCodesTable)
    .values({
      code: parsed.data.code,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : undefined,
    })
    .returning();
  res.status(201).json(formatCode(code));
});

router.delete("/vip/:id", async (req, res): Promise<void> => {
  const params = DeleteVipCodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [code] = await db.delete(vipCodesTable).where(eq(vipCodesTable.id, params.data.id)).returning();
  if (!code) {
    res.status(404).json({ error: "VIP code not found" });
    return;
  }
  res.sendStatus(204);
});

function formatCode(c: typeof vipCodesTable.$inferSelect) {
  return {
    id: c.id,
    code: c.code,
    deviceId: c.deviceId ?? undefined,
    expiresAt: c.expiresAt?.toISOString() ?? undefined,
    isActive: c.isActive,
    createdAt: c.createdAt.toISOString(),
  };
}

export default router;
