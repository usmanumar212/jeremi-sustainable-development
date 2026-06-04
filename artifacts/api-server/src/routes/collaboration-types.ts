import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, collaborationTypesTable } from "@workspace/db";
import {
  ListCollaborationTypesResponse,
  AdminListCollaborationTypesResponse,
  AdminCreateCollaborationTypeBody,
  AdminUpdateCollaborationTypeParams,
  AdminUpdateCollaborationTypeBody,
  AdminUpdateCollaborationTypeResponse,
  AdminDeleteCollaborationTypeParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/collaboration-types", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(collaborationTypesTable)
    .where(eq(collaborationTypesTable.active, true))
    .orderBy(asc(collaborationTypesTable.sortOrder));
  res.json(ListCollaborationTypesResponse.parse(items));
});

router.get("/admin/collaboration-types", async (_req, res): Promise<void> => {
  const items = await db.select().from(collaborationTypesTable).orderBy(asc(collaborationTypesTable.sortOrder));
  res.json(AdminListCollaborationTypesResponse.parse(items));
});

router.post("/admin/collaboration-types", async (req, res): Promise<void> => {
  const parsed = AdminCreateCollaborationTypeBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(collaborationTypesTable).values(parsed.data).returning();
  res.status(201).json(AdminUpdateCollaborationTypeResponse.parse(row));
});

router.patch("/admin/collaboration-types/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateCollaborationTypeParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AdminUpdateCollaborationTypeBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db
    .update(collaborationTypesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(collaborationTypesTable.id, params.data.id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(AdminUpdateCollaborationTypeResponse.parse(row));
});

router.delete("/admin/collaboration-types/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteCollaborationTypeParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(collaborationTypesTable).where(eq(collaborationTypesTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

export default router;
