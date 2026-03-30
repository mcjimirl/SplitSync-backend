import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    firstName: { type: String, default: null },
    lastName: { type: String, default: null },
    passwordHash: { type: String, default: "" },
    role: { type: String, enum: ["SUPER_ADMIN", "USER"], default: "USER" },
    provider: { type: String, enum: ["local"], default: "local" },
    // Profile fields (editable by user)
    age: { type: Number, default: null },
    sex: { type: String, enum: ["male", "female", "other"], default: null },
    heightCm: { type: Number, default: null },
    weightKg: { type: Number, default: null },
    avatarUrl: { type: String, default: null },
  },
  { timestamps: true },
);

export const UserModel = model("User", userSchema);
