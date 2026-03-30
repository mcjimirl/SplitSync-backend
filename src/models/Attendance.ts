import { Schema, model } from "mongoose";

const attendanceSchema = new Schema(
  {
    userId: { type: String, required: true },
    planId: { type: String, required: true },
    date: { type: String, required: true },
    attended: { type: Boolean, required: true },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

attendanceSchema.index({ userId: 1, planId: 1, date: 1 }, { unique: true });

export const AttendanceModel = model("Attendance", attendanceSchema);
