import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const keyCommentsTable = pgTable("key_comments", {
  id: serial("id").primaryKey(),
  keyId: integer("key_id").notNull(),
  comment: text("comment").notNull(),
  aiFlagged: boolean("ai_flagged").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertKeyCommentSchema = createInsertSchema(keyCommentsTable).omit({ id: true, createdAt: true });
export type InsertKeyComment = z.infer<typeof insertKeyCommentSchema>;
export type KeyComment = typeof keyCommentsTable.$inferSelect;
