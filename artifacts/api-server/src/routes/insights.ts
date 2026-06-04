import { Router, type IRouter } from "express";
import { eq, and, asc, desc } from "drizzle-orm";
import { db, insightsTable } from "@workspace/db";
import {
  ListInsightsQueryParams,
  GetInsightParams,
  ListInsightsResponse,
  GetInsightResponse,
  AdminListInsightsResponse,
  AdminGetInsightParams,
  AdminGetInsightResponse,
  AdminUpdateInsightParams,
  AdminUpdateInsightBody,
  AdminDeleteInsightParams,
  AdminCreateInsightBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/insights", async (req, res): Promise<void> => {
  const query = ListInsightsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [eq(insightsTable.published, true)];
  if (query.data.category) {
    conditions.push(eq(insightsTable.category, query.data.category));
  }

  let dbQuery = db
    .select()
    .from(insightsTable)
    .where(and(...conditions))
    .orderBy(desc(insightsTable.publishedAt));

  const insights = await dbQuery;

  const limited = query.data.limit ? insights.slice(0, query.data.limit) : insights;
  res.json(ListInsightsResponse.parse(limited));
});

router.get("/insights/:slug", async (req, res): Promise<void> => {
  const params = GetInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [insight] = await db
    .select()
    .from(insightsTable)
    .where(and(eq(insightsTable.slug, params.data.slug), eq(insightsTable.published, true)));

  if (!insight) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.json(GetInsightResponse.parse(insight));
});

router.get("/admin/insights", async (_req, res): Promise<void> => {
  const insights = await db
    .select()
    .from(insightsTable)
    .orderBy(desc(insightsTable.createdAt));

  res.json(AdminListInsightsResponse.parse(insights));
});

router.post("/admin/insights", async (req, res): Promise<void> => {
  const parsed = AdminCreateInsightBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [insight] = await db.insert(insightsTable).values(parsed.data).returning();
  res.status(201).json(AdminGetInsightResponse.parse(insight));
});

router.get("/admin/insights/:id", async (req, res): Promise<void> => {
  const params = AdminGetInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [insight] = await db.select().from(insightsTable).where(eq(insightsTable.id, params.data.id));

  if (!insight) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.json(AdminGetInsightResponse.parse(insight));
});

router.patch("/admin/insights/:id", async (req, res): Promise<void> => {
  const params = AdminUpdateInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdateInsightBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [insight] = await db
    .update(insightsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(insightsTable.id, params.data.id))
    .returning();

  if (!insight) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.json(AdminGetInsightResponse.parse(insight));
});

router.delete("/admin/insights/:id", async (req, res): Promise<void> => {
  const params = AdminDeleteInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [insight] = await db.delete(insightsTable).where(eq(insightsTable.id, params.data.id)).returning();

  if (!insight) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
