import { Router } from "express";
import { db } from "@workspace/db";
import { extraKeys } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

function detectProtocol(url: string): string {
  if (url.startsWith("vmess://")) return "vmess";
  if (url.startsWith("vless://")) return "vless";
  if (url.startsWith("trojan://")) return "trojan";
  if (url.startsWith("ss://")) return "ss";
  if (url.startsWith("hysteria2://") || url.startsWith("hy2://")) return "hysteria2";
  if (url.startsWith("tuic://")) return "tuic";
  if (url.includes("AmneziaWG") || url.includes("Jc =")) return "amnezia";
  if (url.includes("[Interface]") || url.includes("PrivateKey")) return "wg";
  return "unknown";
}

router.get("/keys", async (req, res) => {
  const { day, protocol, sourceType } = req.query as Record<string, string>;
  const conds: ReturnType<typeof eq>[] = [];
  if (day) conds.push(eq(extraKeys.day, day));
  if (protocol) conds.push(eq(extraKeys.protocol, protocol));
  if (sourceType) conds.push(eq(extraKeys.sourceType, sourceType));
  const rows = await db.select().from(extraKeys).where(conds.length ? and(...conds) : undefined).orderBy(extraKeys.createdAt);
  const now = new Date();
  res.json(rows.filter((k) => !k.expiresAt || new Date(k.expiresAt) > now));
});

router.post("/keys", async (req, res) => {
  const b = req.body as { day: string; keyValue: string; label: string; password?: string; expiresAt?: string; protocol?: string; sourceType?: string };
  const [key] = await db.insert(extraKeys).values({
    day: b.day, keyValue: b.keyValue, label: b.label,
    password: b.password ?? null, expiresAt: b.expiresAt ? new Date(b.expiresAt) : null,
    protocol: b.protocol ?? detectProtocol(b.keyValue), sourceType: b.sourceType ?? "manual",
  }).returning();
  res.status(201).json(key);
});

router.patch("/keys/:id", async (req, res) => {
  const id = Number(req.params.id);
  const b = req.body as { day?: string; keyValue?: string; label?: string; password?: string | null; expiresAt?: string | null; protocol?: string | null };
  const up: Record<string, unknown> = {};
  if (b.day !== undefined) up.day = b.day;
  if (b.keyValue !== undefined) { up.keyValue = b.keyValue; up.protocol = b.protocol ?? detectProtocol(b.keyValue); }
  if (b.label !== undefined) up.label = b.label;
  if ("password" in b) up.password = b.password ?? null;
  if ("expiresAt" in b) up.expiresAt = b.expiresAt ? new Date(b.expiresAt) : null;
  if (b.protocol !== undefined) up.protocol = b.protocol;
  const [u] = await db.update(extraKeys).set(up).where(eq(extraKeys.id, id)).returning();
  res.json(u);
});

router.delete("/keys/:id", async (req, res) => {
  await db.delete(extraKeys).where(eq(extraKeys.id, Number(req.params.id)));
  res.json({ ok: true });
});

router.post("/keys/:id/copy", async (req, res) => {
  await db.update(extraKeys).set({ copyCount: sql`copy_count + 1` }).where(eq(extraKeys.id, Number(req.params.id)));
  res.json({ ok: true });
});

export default router;
