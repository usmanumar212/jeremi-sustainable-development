import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, contactsTable } from "@workspace/db";
import {
  SubmitContactBody,
  AdminListContactsResponse,
  AdminUpdateContactParams,
  AdminUpdateContactBody,
  AdminUpdateContactResponse,
  AdminDeleteContactParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [submission] = await db.insert(contactsTable).values(parsed.data).returning();
  res.status(201).json(submission);
});

router.get("/admin/contacts", async (_req, res): Promise<void> => {
  const submissions = await db
    .select()
    .from(contactsTable)
    .orderBy(desc(contactsTable.createdAt));

  res.json(AdminListContactsResponse.parse(submissions));
});

router.patch("/admin/contacts/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateContactParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdateContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [submission] = await db
    .update(contactsTable)
    .set(parsed.data)
    .where(eq(contactsTable.id, params.data.id))
    .returning();

  if (!submission) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }

  res.json(AdminUpdateContactResponse.parse(submission));
});

router.delete("/admin/contacts/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteContactParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [submission] = await db.delete(contactsTable).where(eq(contactsTable.id, params.data.id)).returning();

  if (!submission) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
