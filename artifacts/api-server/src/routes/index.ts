import { Router, type IRouter } from "express";
import healthRouter from "./health";
import keysRouter from "./keys";
import vipRouter from "./vip";
import settingsRouter from "./settings";
import githubRouter from "./github";
import commentsRouter from "./comments";
import analyticsRouter from "./analytics";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(keysRouter);
router.use(vipRouter);
router.use(settingsRouter);
router.use(githubRouter);
router.use(commentsRouter);
router.use(analyticsRouter);
router.use(aiRouter);

export default router;
