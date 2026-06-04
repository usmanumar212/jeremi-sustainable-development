import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, pageContentTable } from "@workspace/db";
import {
  GetPageContentParams,
  GetPageContentResponse,
  AdminGetPageContentParams,
  AdminGetPageContentResponse,
  AdminUpsertPageContentParams,
  AdminUpsertPageContentBody,
  AdminUpsertPageContentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const VALID_KEYS = new Set(["about", "projects", "sustainability", "partnerships", "insights"]);

function emptyRow(key: string) {
  return { pageKey: key, content: {}, updatedAt: new Date() };
}

router.get("/page-content/:key", async (req, res): Promise<void> => {
  const params = GetPageContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!VALID_KEYS.has(params.data.key)) {
    res.json(GetPageContentResponse.parse(emptyRow(params.data.key)));
    return;
  }
  const [row] = await db.select().from(pageContentTable).where(eq(pageContentTable.pageKey, params.data.key));
  res.json(GetPageContentResponse.parse(row ?? emptyRow(params.data.key)));
});

router.get("/admin/page-content/:key", async (req, res): Promise<void> => {
  const params = AdminGetPageContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.select().from(pageContentTable).where(eq(pageContentTable.pageKey, params.data.key));
  res.json(AdminGetPageContentResponse.parse(row ?? emptyRow(params.data.key)));
});

router.put("/admin/page-content/:key", async (req, res): Promise<void> => {
  const params = AdminUpsertPageContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!VALID_KEYS.has(params.data.key)) {
    res.status(400).json({ error: `Unknown page key: ${params.data.key}` });
    return;
  }
  const parsed = AdminUpsertPageContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(pageContentTable)
    .values({ pageKey: params.data.key, content: parsed.data.content as Record<string, unknown> })
    .onConflictDoUpdate({
      target: pageContentTable.pageKey,
      set: { content: parsed.data.content as Record<string, unknown>, updatedAt: new Date() },
    })
    .returning();
  res.json(AdminUpsertPageContentResponse.parse(row));
});

export default router;
