import { Router, type IRouter } from "express";
import healthRouter from "./health";
import keysRouter from "./keys";
import daysRouter from "./days";
import vipRouter from "./vip";
import settingsRouter from "./settings";
import githubRouter from "./github";
import logsRouter from "./logs";
import patchesRouter from "./patches";
import analyticsRouter from "./analytics";
import aiRouter from "./ai";
import changelogsRouter from "./comments";

const router: IRouter = Router();

router.use(healthRouter);
router.use(daysRouter);
router.use(keysRouter);
router.use(vipRouter);
router.use(settingsRouter);
router.use(githubRouter);
router.use(logsRouter);
router.use(patchesRouter);
router.use(analyticsRouter);
router.use(aiRouter);
router.use(changelogsRouter);

export default router;
