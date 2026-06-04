import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const collaborationTypesTable = pgTable("collaboration_types", {
  id: serial("id").primaryKey(),
  icon: text("icon").notNull().default("Building2"),
  title: text("title").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCollaborationTypeSchema = createInsertSchema(collaborationTypesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCollaborationType = z.infer<typeof insertCollaborationTypeSchema>;
export type CollaborationType = typeof collaborationTypesTable.$inferSelect;
