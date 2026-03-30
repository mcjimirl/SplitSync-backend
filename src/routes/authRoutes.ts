import { Router } from "express";
import {
  getCurrentUser,
  login,
  signup,
  updateMe,
  uploadMyAvatar,
} from "../controllers/authController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { avatarUpload } from "../middlewares/uploadMiddleware.js";

const authRouter = Router();

authRouter.post("/login", login);
authRouter.post("/signup", signup);
authRouter.get("/me", getCurrentUser);
authRouter.put("/me", updateMe);
authRouter.post("/me/avatar", requireAuth, avatarUpload.single("avatar"), uploadMyAvatar);

export default authRouter;
