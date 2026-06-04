import { pgTable, serial, timestamp, jsonb } from "drizzle-orm/pg-core";

export const siteSettingsTable = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  carouselMessages: jsonb("carousel_messages").$type<string[]>().notNull().default([]),
  projectsMarqueeMessages: jsonb("projects_marquee_messages").$type<string[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type SiteSettings = typeof siteSettingsTable.$inferSelect;
