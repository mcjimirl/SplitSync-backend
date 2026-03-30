import { Request, Response } from "express";
import { z } from "zod";
import { AttendanceModel } from "../models/Attendance.js";
import { PlanModel } from "../models/Plan.js";
import type { AuthenticatedRequest } from "../types/auth.js";

const attendanceSchema = z.object({
  planId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  attended: z.boolean(),
  note: z.string().max(200).optional().default(""),
});

export async function getMyPlans(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const plans = await PlanModel.find({ userId: authReq.authUser.sub }).sort({ createdAt: -1 }).lean();
  return res.status(200).json({ plans });
}

export async function getAttendance(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const planId = String(req.query.planId ?? "");
  if (!planId) {
    return res.status(400).json({ message: "planId is required." });
  }

  const attendance = await AttendanceModel.find({ userId: authReq.authUser.sub, planId }).sort({ date: 1 }).lean();
  return res.status(200).json({ attendance });
}

export async function markAttendance(req: Request, res: Response) {
  const parsed = attendanceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid attendance payload", errors: parsed.error.flatten() });
  }

  const authReq = req as AuthenticatedRequest;
  const payload = parsed.data;

  const result = await AttendanceModel.findOneAndUpdate(
    { userId: authReq.authUser.sub, planId: payload.planId, date: payload.date },
    {
      userId: authReq.authUser.sub,
      planId: payload.planId,
      date: payload.date,
      attended: payload.attended,
      note: payload.note ?? "",
    },
    { upsert: true, new: true },
  ).lean();

  return res.status(200).json({ attendance: result });
}
