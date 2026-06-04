import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const pageContentTable = pgTable("page_content", {
  pageKey: text("page_key").primaryKey(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type PageContent = typeof pageContentTable.$inferSelect;
