import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, projectsTable, insightsTable, teamTable, partnersTable, contactsTable } from "@workspace/db";
import { GetAdminStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [
    [totalProjectsRow],
    [publishedProjectsRow],
    [totalInsightsRow],
    [publishedInsightsRow],
    [totalContactsRow],
    [unreadContactsRow],
    [totalTeamRow],
    [totalPartnersRow],
  ] = await Promise.all([
    db.select({ count: count() }).from(projectsTable),
    db.select({ count: count() }).from(projectsTable).where(eq(projectsTable.published, true)),
    db.select({ count: count() }).from(insightsTable),
    db.select({ count: count() }).from(insightsTable).where(eq(insightsTable.published, true)),
    db.select({ count: count() }).from(contactsTable),
    db.select({ count: count() }).from(contactsTable).where(eq(contactsTable.read, false)),
    db.select({ count: count() }).from(teamTable),
    db.select({ count: count() }).from(partnersTable),
  ]);

  res.json(
    GetAdminStatsResponse.parse({
      totalProjects: totalProjectsRow.count,
      publishedProjects: publishedProjectsRow.count,
      totalInsights: totalInsightsRow.count,
      publishedInsights: publishedInsightsRow.count,
      totalContacts: totalContactsRow.count,
      unreadContacts: unreadContactsRow.count,
      totalTeam: totalTeamRow.count,
      totalPartners: totalPartnersRow.count,
    })
  );
});

export default router;
