import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, focusAreasTable } from "@workspace/db";
import {
  ListFocusAreasResponse,
  AdminListFocusAreasResponse,
  AdminCreateFocusAreaBody,
  AdminUpdateFocusAreaParams,
  AdminUpdateFocusAreaBody,
  AdminUpdateFocusAreaResponse,
  AdminDeleteFocusAreaParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/focus-areas", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(focusAreasTable)
    .where(eq(focusAreasTable.published, true))
    .orderBy(asc(focusAreasTable.sortOrder));
  res.json(ListFocusAreasResponse.parse(items));
});

router.get("/admin/focus-areas", async (_req, res): Promise<void> => {
  const items = await db.select().from(focusAreasTable).orderBy(asc(focusAreasTable.sortOrder));
  res.json(AdminListFocusAreasResponse.parse(items));
});

router.post("/admin/focus-areas", async (req, res): Promise<void> => {
  const parsed = AdminCreateFocusAreaBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(focusAreasTable).values(parsed.data).returning();
  res.status(201).json(AdminUpdateFocusAreaResponse.parse(row));
});

router.patch("/admin/focus-areas/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateFocusAreaParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AdminUpdateFocusAreaBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db
    .update(focusAreasTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(focusAreasTable.id, params.data.id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(AdminUpdateFocusAreaResponse.parse(row));
});

router.delete("/admin/focus-areas/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteFocusAreaParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(focusAreasTable).where(eq(focusAreasTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

export default router;
