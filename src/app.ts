import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import adminRouter from "./routes/adminRoutes.js";
import authRouter from "./routes/authRoutes.js";
import schedulerRouter from "./routes/schedulerRoutes.js";
import splitRouter from "./routes/splitRoutes.js";
import workoutRouter from "./routes/workoutRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/health", (_req, res) => res.status(200).json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/splits", splitRouter);
app.use("/api/scheduler", schedulerRouter);
app.use("/api/workouts", workoutRouter);

app.use(errorHandler);

export default app;
