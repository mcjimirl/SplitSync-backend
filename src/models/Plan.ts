import { Schema, model } from "mongoose";

const planSchema = new Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    userName: { type: String, required: true },
    title: { type: String, required: true },
    goal: { type: String, required: true },
    profileSummary: { type: Object, required: true },
    schedule: { type: Array, required: true },
  },
  { timestamps: true },
);

export const PlanModel = model("Plan", planSchema);
