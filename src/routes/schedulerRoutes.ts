import { Router } from "express";
import {
  getAttendance,
  getMyPlans,
  markAttendance,
} from "../controllers/schedulerController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const schedulerRouter = Router();

schedulerRouter.get("/plans", requireAuth, getMyPlans);
schedulerRouter.get("/attendance", requireAuth, getAttendance);
schedulerRouter.put("/attendance", requireAuth, markAttendance);

export default schedulerRouter;
