import { Router } from "express";
import {
  getAllPlans,
  getAllUsers,
  getUserPlans,
} from "../controllers/adminController.js";
import { requireAuth, requireSuperAdmin } from "../middlewares/authMiddleware.js";

const adminRouter = Router();

adminRouter.use(requireAuth, requireSuperAdmin);
adminRouter.get("/users", getAllUsers);
adminRouter.get("/plans", getAllPlans);
adminRouter.get("/users/:userId/plans", getUserPlans);

export default adminRouter;
