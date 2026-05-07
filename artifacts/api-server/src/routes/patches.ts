import { Router } from "express";
import { db } from "@workspace/db";
import { adminPatches } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/patches/css-bundle", async (_req, res) => {
  const patches = await db.select().from(adminPatches)
    .where(eq(adminPatches.isApplied, true))
    .orderBy(adminPatches.createdAt);
  const css = patches.filter(p => p.type === "css").map(p => `/* ${p.name} */\n${p.newContent ?? ""}`).join("\n\n");
  res.setHeader("Content-Type", "text/plain");
  res.send(css);
});

router.get("/patches", async (_req, res) => {
  const rows = await db.select().from(adminPatches).orderBy(sql`created_at desc`);
  res.json(rows);
});

router.post("/patches", async (req, res) => {
  const b = req.body as { type: string; name: string; newContent: string; filePath?: string; prevContent?: string };
  const [patch] = await db.insert(adminPatches).values({
    type: b.type, name: b.name, newContent: b.newContent,
    filePath: b.filePath ?? null, prevContent: b.prevContent ?? null, isApplied: true,
  }).returning();
  res.status(201).json(patch);
});

router.patch("/patches/:id", async (req, res) => {
  const id = Number(req.params.id);
  const b = req.body as { name?: string; newContent?: string; isApplied?: boolean };
  const up: Record<string, unknown> = {};
  if (b.name !== undefined) up.name = b.name;
  if (b.newContent !== undefined) up.newContent = b.newContent;
  if (b.isApplied !== undefined) up.isApplied = b.isApplied;
  const [p] = await db.update(adminPatches).set(up).where(eq(adminPatches.id, id)).returning();
  res.json(p);
});

router.delete("/patches/:id", async (req, res) => {
  await db.delete(adminPatches).where(eq(adminPatches.id, Number(req.params.id)));
  res.json({ ok: true });
});

router.delete("/patches", async (_req, res) => {
  await db.delete(adminPatches);
  res.json({ ok: true });
});

export default router;
