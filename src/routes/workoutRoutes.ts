import { Router } from "express";
import {
  getMyExerciseGuides,
  getWorkoutLibrary,
} from "../controllers/workoutController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const workoutRouter = Router();

workoutRouter.get("/library", requireAuth, getWorkoutLibrary);
workoutRouter.get("/guides", requireAuth, getMyExerciseGuides);

export default workoutRouter;
