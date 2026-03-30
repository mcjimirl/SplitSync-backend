import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { UserModel } from "../models/User.js";

export async function seedSuperAdmin() {
  if (!mongoose.connection.readyState) {
    return;
  }

  const email = (process.env.SUPER_ADMIN_EMAIL ?? "").toLowerCase();
  const name = process.env.SUPER_ADMIN_NAME ?? "Super Admin";
  const password = process.env.SUPER_ADMIN_PASSWORD ?? "ChangeMe123!";

  if (!email) {
    return;
  }

  const existing = await UserModel.findOne({ email });
  if (existing) {
    if (existing.role !== "SUPER_ADMIN") {
      existing.role = "SUPER_ADMIN";
      await existing.save();
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await UserModel.create({
    email,
    name,
    passwordHash,
    role: "SUPER_ADMIN",
    provider: "local",
  });
}
