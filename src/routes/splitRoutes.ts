import { Router } from "express";
import { generateSplit } from "../controllers/splitController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const splitRouter = Router();

splitRouter.post("/generate", requireAuth, generateSplit);

export default splitRouter;
