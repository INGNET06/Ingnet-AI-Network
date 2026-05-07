import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, keyCommentsTable } from "@workspace/db";
import {
  ListKeyCommentsParams,
  CreateKeyCommentParams,
  CreateKeyCommentBody,
  DeleteKeyCommentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/keys/:keyId/comments", async (req, res): Promise<void> => {
  const params = ListKeyCommentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const comments = await db
    .select()
    .from(keyCommentsTable)
    .where(eq(keyCommentsTable.keyId, params.data.keyId));
  res.json(comments.map(formatComment));
});

router.post("/keys/:keyId/comments", async (req, res): Promise<void> => {
  const params = CreateKeyCommentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = CreateKeyCommentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const SPAM_KEYWORDS = ["http://", "https://", "buy now", "click here", "admin_password"];
  const lower = body.data.comment.toLowerCase();
  const aiFlagged = SPAM_KEYWORDS.some((kw) => lower.includes(kw));
  const [comment] = await db
    .insert(keyCommentsTable)
    .values({ keyId: params.data.keyId, comment: body.data.comment, aiFlagged })
    .returning();
  res.status(201).json(formatComment(comment));
});

router.delete("/keys/:keyId/comments/:commentId", async (req, res): Promise<void> => {
  const params = DeleteKeyCommentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [comment] = await db
    .delete(keyCommentsTable)
    .where(
      and(
        eq(keyCommentsTable.id, params.data.commentId),
        eq(keyCommentsTable.keyId, params.data.keyId)
      )
    )
    .returning();
  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }
  res.sendStatus(204);
});

function formatComment(c: typeof keyCommentsTable.$inferSelect) {
  return {
    id: c.id,
    keyId: c.keyId,
    comment: c.comment,
    aiFlagged: c.aiFlagged,
    createdAt: c.createdAt.toISOString(),
  };
}

export default router;
