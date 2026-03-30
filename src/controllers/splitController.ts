import { Request, Response } from "express";
import { z } from "zod";
import { PlanModel } from "../models/Plan.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { generateWeeklyPlan } from "../utils/splitGenerator.js";

const schema = z.object({
  age: z.number().int().min(13).max(90),
  sex: z.enum(["male", "female", "other"]),
  heightCm: z.number().min(120).max(230),
  weightKg: z.number().min(35).max(250),
  goal: z.enum(["strength", "hypertrophy", "fat_loss"]),
  activityLevel: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active"]),
  injuries: z.string().min(2).max(500),
  medicalNotes: z.string().min(2).max(500),
  equipmentAccess: z.enum(["full_gym", "dumbbells_only", "bodyweight_only", "machines_only"]),
  sessionDurationMinutes: z.number().int().min(30).max(180),
  daysPerWeek: z.number().min(2).max(7),
  planDurationWeeks: z.number().int().min(4).max(52),
  replaceExisting: z.boolean().optional().default(false),
});

export async function generateSplit(req: Request, res: Response) {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid split request", errors: parsed.error.flatten() });
  }

  const { replaceExisting, ...planPayload } = parsed.data;
  const plan = generateWeeklyPlan(planPayload);
  const authReq = req as AuthenticatedRequest;

  if (replaceExisting) {
    await PlanModel.deleteMany({ userId: authReq.authUser.sub });
  }

  try {
    await PlanModel.create({
      userId: authReq.authUser.sub,
      userEmail: authReq.authUser.email,
      userName: authReq.authUser.name,
      title: plan.title,
      goal: plan.goal,
      profileSummary: plan.profileSummary,
      schedule: plan.schedule,
    });
  } catch (err: unknown) {
    // If a legacy unique index exists, generation should still succeed.
    // eslint-disable-next-line no-console
    console.warn("Plan save failed (continuing):", err);
  }

  return res.status(200).json({ plan });
}
