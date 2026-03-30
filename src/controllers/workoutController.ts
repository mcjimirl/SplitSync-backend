import { Request, Response } from "express";
import { PlanModel } from "../models/Plan.js";
import type { AuthenticatedRequest } from "../types/auth.js";

const exercises = [
  {
    id: "1",
    name: "Back Squat",
    muscleGroup: "Legs",
    equipment: "Barbell",
    difficulty: "hard",
    instruction: "Brace core, descend with control, and drive through whole foot.",
  },
  {
    id: "2",
    name: "Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
    difficulty: "moderate",
    instruction: "Pin shoulder blades and keep wrists stacked over elbows.",
  },
  {
    id: "3",
    name: "Lat Pulldown",
    muscleGroup: "Back",
    equipment: "Machine",
    difficulty: "easy",
    instruction: "Pull elbows down and back while keeping torso stable.",
  },
  {
    id: "4",
    name: "Romanian Deadlift",
    muscleGroup: "Hamstrings",
    equipment: "Barbell",
    difficulty: "moderate",
    instruction: "Hinge at hips and keep a neutral spine throughout the rep.",
  },
];

export function getWorkoutLibrary(_req: Request, res: Response) {
  return res.status(200).json({ exercises });
}

export async function getMyExerciseGuides(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const latestPlan = await PlanModel.findOne({ userId: authReq.authUser.sub }).sort({ createdAt: -1 }).lean();
  if (!latestPlan) {
    return res.status(200).json({ guides: [] });
  }

  const guides = latestPlan.schedule.flatMap((day: { day: string; exercises: Array<{ name: string; instruction: string }> }) =>
    day.exercises.map((exercise) => ({
      day: day.day,
      name: exercise.name,
      instruction: exercise.instruction,
    })),
  );

  return res.status(200).json({ guides });
}
