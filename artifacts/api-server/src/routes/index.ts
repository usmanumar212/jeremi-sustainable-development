import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import projectsRouter from "./projects";
import insightsRouter from "./insights";
import teamRouter from "./team";
import partnersRouter from "./partners";
import contactsRouter from "./contacts";
import adminStatsRouter from "./admin-stats";
import storageRouter from "./storage";
import siteSettingsRouter from "./site-settings";
import pageContentRouter from "./page-content";
import approachItemsRouter from "./approach-items";
import focusAreasRouter from "./focus-areas";
import collaborationTypesRouter from "./collaboration-types";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(projectsRouter);
router.use(insightsRouter);
router.use(teamRouter);
router.use(partnersRouter);
router.use(contactsRouter);
router.use(adminStatsRouter);
router.use(storageRouter);
router.use(siteSettingsRouter);
router.use(pageContentRouter);
router.use(approachItemsRouter);
router.use(focusAreasRouter);
router.use(collaborationTypesRouter);

export default router;
