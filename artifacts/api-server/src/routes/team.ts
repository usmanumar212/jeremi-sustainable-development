import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, teamTable } from "@workspace/db";
import {
  ListTeamResponse,
  AdminListTeamResponse,
  AdminCreateTeamMemberBody,
  AdminGetTeamMemberParams,
  AdminGetTeamMemberResponse,
  AdminUpdateTeamMemberParams,
  AdminUpdateTeamMemberBody,
  AdminUpdateTeamMemberResponse,
  AdminDeleteTeamMemberParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/team", async (_req, res): Promise<void> => {
  const members = await db
    .select()
    .from(teamTable)
    .where(eq(teamTable.active, true))
    .orderBy(asc(teamTable.sortOrder));

  res.json(ListTeamResponse.parse(members));
});

router.get("/admin/team", async (_req, res): Promise<void> => {
  const members = await db.select().from(teamTable).orderBy(asc(teamTable.sortOrder));
  res.json(AdminListTeamResponse.parse(members));
});

router.post("/admin/team", async (req, res): Promise<void> => {
  const parsed = AdminCreateTeamMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [member] = await db.insert(teamTable).values(parsed.data).returning();
  res.status(201).json(AdminUpdateTeamMemberResponse.parse(member));
});

router.get("/admin/team/:id", async (req, res): Promise<void> => {
  const params = AdminGetTeamMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [member] = await db.select().from(teamTable).where(eq(teamTable.id, params.data.id));
  if (!member) {
    res.status(404).json({ error: "Team member not found" });
    return;
  }
  res.json(AdminGetTeamMemberResponse.parse(member));
});

router.patch("/admin/team/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateTeamMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdateTeamMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [member] = await db
    .update(teamTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(teamTable.id, params.data.id))
    .returning();

  if (!member) {
    res.status(404).json({ error: "Team member not found" });
    return;
  }

  res.json(AdminUpdateTeamMemberResponse.parse(member));
});

router.delete("/admin/team/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteTeamMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [member] = await db.delete(teamTable).where(eq(teamTable.id, params.data.id)).returning();

  if (!member) {
    res.status(404).json({ error: "Team member not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
