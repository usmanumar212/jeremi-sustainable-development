import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, partnersTable } from "@workspace/db";
import {
  ListPartnersResponse,
  AdminListPartnersResponse,
  AdminCreatePartnerBody,
  AdminGetPartnerParams,
  AdminGetPartnerResponse,
  AdminUpdatePartnerParams,
  AdminUpdatePartnerBody,
  AdminUpdatePartnerResponse,
  AdminDeletePartnerParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/partners", async (_req, res): Promise<void> => {
  const partners = await db
    .select()
    .from(partnersTable)
    .where(eq(partnersTable.active, true))
    .orderBy(asc(partnersTable.sortOrder));

  res.json(ListPartnersResponse.parse(partners));
});

router.get("/admin/partners", async (_req, res): Promise<void> => {
  const partners = await db.select().from(partnersTable).orderBy(asc(partnersTable.sortOrder));
  res.json(AdminListPartnersResponse.parse(partners));
});

router.post("/admin/partners", async (req, res): Promise<void> => {
  const parsed = AdminCreatePartnerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [partner] = await db.insert(partnersTable).values(parsed.data).returning();
  res.status(201).json(AdminUpdatePartnerResponse.parse(partner));
});

router.get("/admin/partners/:id", async (req, res): Promise<void> => {
  const params = AdminGetPartnerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [partner] = await db.select().from(partnersTable).where(eq(partnersTable.id, params.data.id));
  if (!partner) {
    res.status(404).json({ error: "Partner not found" });
    return;
  }
  res.json(AdminGetPartnerResponse.parse(partner));
});

router.patch("/admin/partners/:id", async (req, res): Promise<void> => {
  const params = AdminUpdatePartnerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdatePartnerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [partner] = await db
    .update(partnersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(partnersTable.id, params.data.id))
    .returning();

  if (!partner) {
    res.status(404).json({ error: "Partner not found" });
    return;
  }

  res.json(AdminUpdatePartnerResponse.parse(partner));
});

router.delete("/admin/partners/:id", async (req, res): Promise<void> => {
  const params = AdminDeletePartnerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [partner] = await db.delete(partnersTable).where(eq(partnersTable.id, params.data.id)).returning();

  if (!partner) {
    res.status(404).json({ error: "Partner not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
