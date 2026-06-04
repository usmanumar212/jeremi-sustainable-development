import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, approachItemsTable } from "@workspace/db";
import {
  ListApproachItemsResponse,
  AdminListApproachItemsResponse,
  AdminCreateApproachItemBody,
  AdminUpdateApproachItemParams,
  AdminUpdateApproachItemBody,
  AdminUpdateApproachItemResponse,
  AdminDeleteApproachItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/approach-items", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(approachItemsTable)
    .where(eq(approachItemsTable.active, true))
    .orderBy(asc(approachItemsTable.sortOrder));
  res.json(ListApproachItemsResponse.parse(items));
});

router.get("/admin/approach-items", async (_req, res): Promise<void> => {
  const items = await db.select().from(approachItemsTable).orderBy(asc(approachItemsTable.sortOrder));
  res.json(AdminListApproachItemsResponse.parse(items));
});

router.post("/admin/approach-items", async (req, res): Promise<void> => {
  const parsed = AdminCreateApproachItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(approachItemsTable).values(parsed.data).returning();
  res.status(201).json(AdminUpdateApproachItemResponse.parse(row));
});

router.patch("/admin/approach-items/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateApproachItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AdminUpdateApproachItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db
    .update(approachItemsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(approachItemsTable.id, params.data.id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(AdminUpdateApproachItemResponse.parse(row));
});

router.delete("/admin/approach-items/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteApproachItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(approachItemsTable).where(eq(approachItemsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

export default router;
