import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const approachItemsTable = pgTable("approach_items", {
  id: serial("id").primaryKey(),
  icon: text("icon").notNull().default("Building2"),
  title: text("title").notNull(),
  body: text("body").notNull(),
  hoverWord: text("hover_word"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertApproachItemSchema = createInsertSchema(approachItemsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertApproachItem = z.infer<typeof insertApproachItemSchema>;
export type ApproachItem = typeof approachItemsTable.$inferSelect;
