import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { UserModel } from "../models/User.js";
import { signAuthToken, verifyAuthToken } from "../utils/authTokens.js";

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  }

  const normalizedEmail = email.toLowerCase();

  if (!mongoose.connection.readyState) {
    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL ?? "").toLowerCase();
    const superAdminPassword =
      process.env.SUPER_ADMIN_PASSWORD ?? "ChangeMe123!";
    if (
      normalizedEmail === superAdminEmail &&
      password === superAdminPassword
    ) {
      const token = signAuthToken({
        id: "local-super-admin",
        email: normalizedEmail,
        name: process.env.SUPER_ADMIN_NAME ?? "Super Admin",
        firstName:
          (process.env.SUPER_ADMIN_NAME ?? "Super").split(" ")[0] ?? "Super",
        lastName:
          (process.env.SUPER_ADMIN_NAME ?? "Admin")
            .split(" ")
            .slice(1)
            .join(" ") || "Admin",
        role: "SUPER_ADMIN",
      });
      return res.status(200).json({ token });
    }
    return res
      .status(503)
      .json({ message: "Database is not connected. Configure MONGO_URI." });
  }

  const user = await UserModel.findOne({ email: normalizedEmail });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const token = signAuthToken({
    id: String(user._id),
    email: user.email,
    name: user.name,
    firstName: user.firstName ?? user.name.split(" ")[0] ?? null,
    lastName:
      user.lastName ?? (user.name.split(" ").slice(1).join(" ") || null),
    role: user.role,
  });
  return res.status(200).json({ token });
}

export async function signup(req: Request, res: Response) {
  const { email, password, firstName, lastName } = req.body as {
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
  };
  if (!email || !password || !firstName || !lastName) {
    return res
      .status(400)
      .json({
        message: "First name, last name, email, and password are required.",
      });
  }
  if (password.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters." });
  }

  if (!mongoose.connection.readyState) {
    return res
      .status(503)
      .json({ message: "Database is not connected. Configure MONGO_URI." });
  }

  const normalizedEmail = email.toLowerCase();
  const exists = await UserModel.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL ?? "").toLowerCase();
  const passwordHash = await bcrypt.hash(password, 10);
  const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
  const user = await UserModel.create({
    email: normalizedEmail,
    name: fullName,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    passwordHash,
    role: normalizedEmail === superAdminEmail ? "SUPER_ADMIN" : "USER",
    provider: "local",
  });

  const token = signAuthToken({
    id: String(user._id),
    email: user.email,
    name: user.name,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    role: user.role,
  });

  return res.status(201).json({ token });
}

export function getCurrentUser(req: Request, res: Response) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyAuthToken(token);
    if (
      !mongoose.connection.readyState ||
      payload.sub === "local-super-admin"
    ) {
      return res.status(200).json({ user: payload });
    }

    return UserModel.findById(payload.sub)
      .lean()
      .then((doc) => {
        if (!doc) return res.status(200).json({ user: payload });
        return res.status(200).json({
          user: {
            ...payload,
            firstName: doc.firstName ?? payload.firstName ?? null,
            lastName: doc.lastName ?? payload.lastName ?? null,
            age: doc.age ?? null,
            sex: (doc.sex ?? null) as "male" | "female" | "other" | null,
            heightCm: doc.heightCm ?? null,
            weightKg: doc.weightKg ?? null,
            avatarUrl: doc.avatarUrl ?? null,
          },
        });
      })
      .catch(() => res.status(200).json({ user: payload }));
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  firstName: z.string().min(1).max(40).optional(),
  lastName: z.string().min(1).max(40).optional(),
  age: z.number().int().min(13).max(90).nullable().optional(),
  sex: z.enum(["male", "female", "other"]).nullable().optional(),
  heightCm: z.number().min(120).max(230).nullable().optional(),
  weightKg: z.number().min(35).max(250).nullable().optional(),
  avatarUrl: z.string().url().or(z.literal("")).nullable().optional(),
});

export async function updateMe(req: Request, res: Response) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  let payload: ReturnType<typeof verifyAuthToken>;
  try {
    payload = verifyAuthToken(token);
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (!mongoose.connection.readyState || payload.sub === "local-super-admin") {
    return res
      .status(503)
      .json({ message: "Database is not connected. Configure MONGO_URI." });
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({
        message: "Invalid profile payload",
        errors: parsed.error.flatten(),
      });
  }

  const updatePayload = {
    ...parsed.data,
    name:
      parsed.data.firstName || parsed.data.lastName
        ? `${parsed.data.firstName ?? ""} ${parsed.data.lastName ?? ""}`.trim()
        : parsed.data.name,
    avatarUrl: parsed.data.avatarUrl === "" ? null : parsed.data.avatarUrl,
  };

  const updated = await UserModel.findByIdAndUpdate(
    payload.sub,
    updatePayload,
    { new: true },
  ).lean();
  if (!updated) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.status(200).json({
    user: {
      sub: String(updated._id),
      email: updated.email,
      name: updated.name,
      firstName: updated.firstName ?? null,
      lastName: updated.lastName ?? null,
      role: updated.role,
      age: updated.age ?? null,
      sex: (updated.sex ?? null) as "male" | "female" | "other" | null,
      heightCm: updated.heightCm ?? null,
      weightKg: updated.weightKg ?? null,
      avatarUrl: updated.avatarUrl ?? null,
    },
  });
}

export async function uploadMyAvatar(req: Request, res: Response) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  let payload: ReturnType<typeof verifyAuthToken>;
  try {
    payload = verifyAuthToken(token);
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (!mongoose.connection.readyState || payload.sub === "local-super-admin") {
    return res
      .status(503)
      .json({ message: "Database is not connected. Configure MONGO_URI." });
  }
  if (!req.file) {
    return res.status(400).json({ message: "Avatar file is required." });
  }

  const current = await UserModel.findById(payload.sub).lean();
  if (!current) {
    return res.status(404).json({ message: "User not found." });
  }

  if (current.avatarUrl?.startsWith("/uploads/")) {
    const oldPath = path.resolve(current.avatarUrl.slice(1));
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const updated = await UserModel.findByIdAndUpdate(
    payload.sub,
    { avatarUrl },
    { new: true },
  ).lean();
  if (!updated) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.status(200).json({
    user: {
      sub: String(updated._id),
      email: updated.email,
      name: updated.name,
      firstName: updated.firstName ?? null,
      lastName: updated.lastName ?? null,
      role: updated.role,
      age: updated.age ?? null,
      sex: (updated.sex ?? null) as "male" | "female" | "other" | null,
      heightCm: updated.heightCm ?? null,
      weightKg: updated.weightKg ?? null,
      avatarUrl: updated.avatarUrl ?? null,
    },
  });
}
