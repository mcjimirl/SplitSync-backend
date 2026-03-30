import { Request, Response } from "express";
import { AttendanceModel } from "../models/Attendance.js";
import { PlanModel } from "../models/Plan.js";
import { UserModel } from "../models/User.js";

export async function getAllUsers(_req: Request, res: Response) {
  const users = await UserModel.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
  return res.status(200).json({ users });
}

export async function getAllPlans(_req: Request, res: Response) {
  const plans = await PlanModel.find({}).sort({ createdAt: -1 }).lean();
  return res.status(200).json({ plans });
}

export async function getUserPlans(req: Request, res: Response) {
  const userId = req.params.userId;
  const plans = await PlanModel.find({ userId }).sort({ createdAt: -1 }).lean();
  const attendance = await AttendanceModel.find({ userId }).sort({ date: 1 }).lean();
  return res.status(200).json({ plans, attendance });
}
