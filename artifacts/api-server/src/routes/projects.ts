import { Router, type IRouter } from "express";
import { eq, and, asc } from "drizzle-orm";
import { db, projectsTable } from "@workspace/db";
import {
  ListProjectsQueryParams,
  GetProjectParams,
  ListProjectsResponse,
  GetProjectResponse,
  AdminListProjectsResponse,
  AdminGetProjectParams,
  AdminGetProjectResponse,
  AdminUpdateProjectParams,
  AdminUpdateProjectBody,
  AdminDeleteProjectParams,
  AdminCreateProjectBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/projects", async (req, res): Promise<void> => {
  const query = ListProjectsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [eq(projectsTable.published, true)];
  if (query.data.featured !== undefined) {
    conditions.push(eq(projectsTable.featured, query.data.featured));
  }

  const projects = await db
    .select()
    .from(projectsTable)
    .where(and(...conditions))
    .orderBy(asc(projectsTable.sortOrder));

  res.json(ListProjectsResponse.parse(projects));
});

router.get("/projects/:slug", async (req, res): Promise<void> => {
  const params = GetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db
    .select()
    .from(projectsTable)
    .where(and(eq(projectsTable.slug, params.data.slug), eq(projectsTable.published, true)));

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json(GetProjectResponse.parse(project));
});

router.get("/admin/projects", async (_req, res): Promise<void> => {
  const projects = await db
    .select()
    .from(projectsTable)
    .orderBy(asc(projectsTable.sortOrder));

  res.json(AdminListProjectsResponse.parse(projects));
});

router.post("/admin/projects", async (req, res): Promise<void> => {
  const parsed = AdminCreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db.insert(projectsTable).values(parsed.data).returning();
  res.status(201).json(AdminGetProjectResponse.parse(project));
});

router.get("/admin/projects/:id", async (req, res): Promise<void> => {
  const params = AdminGetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, params.data.id));

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json(AdminGetProjectResponse.parse(project));
});

router.patch("/admin/projects/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db
    .update(projectsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(projectsTable.id, params.data.id))
    .returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json(AdminGetProjectResponse.parse(project));
});

router.delete("/admin/projects/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db.delete(projectsTable).where(eq(projectsTable.id, params.data.id)).returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
