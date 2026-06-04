import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, siteSettingsTable } from "@workspace/db";
import {
  GetSiteSettingsResponse,
  AdminGetSiteSettingsResponse,
  AdminUpdateSiteSettingsBody,
  AdminUpdateSiteSettingsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const DEFAULT_CAROUSEL: string[] = [
  "Real Estate · Infrastructure · Industry · Advisory",
  "Sustainable Development Across Nigeria",
  "Designing Africa's Next Generation of Growth",
  "Building Tomorrow's Communities Today",
  "6 Active Cities · 10+ Projects in Pipeline",
];

async function getOrCreateSettings() {
  const rows = await db.select().from(siteSettingsTable).limit(1);
  if (rows.length > 0) return rows[0];
  const [row] = await db
    .insert(siteSettingsTable)
    .values({ carouselMessages: DEFAULT_CAROUSEL })
    .returning();
  return row;
}

router.get("/site-settings", async (_req, res): Promise<void> => {
  const settings = await getOrCreateSettings();
  res.json(GetSiteSettingsResponse.parse(settings));
});

router.get("/admin/site-settings", async (_req, res): Promise<void> => {
  const settings = await getOrCreateSettings();
  res.json(AdminGetSiteSettingsResponse.parse(settings));
});

router.patch("/admin/site-settings", async (req, res): Promise<void> => {
  const parsed = AdminUpdateSiteSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await getOrCreateSettings();
  const [updated] = await db
    .update(siteSettingsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(siteSettingsTable.id, existing.id))
    .returning();

  res.json(AdminUpdateSiteSettingsResponse.parse(updated));
});

export default router;
