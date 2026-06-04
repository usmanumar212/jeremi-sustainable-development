import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const focusAreasTable = pgTable("focus_areas", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  image: text("image"),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFocusAreaSchema = createInsertSchema(focusAreasTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFocusArea = z.infer<typeof insertFocusAreaSchema>;
export type FocusArea = typeof focusAreasTable.$inferSelect;
