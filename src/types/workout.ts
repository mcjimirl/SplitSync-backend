export type TrainingGoal = "strength" | "hypertrophy" | "fat_loss";
export type BiologicalSex = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "lightly_active" | "moderately_active" | "very_active";
export type EquipmentAccess = "full_gym" | "dumbbells_only" | "bodyweight_only" | "machines_only";

export type SplitRequest = {
  age: number;
  sex: BiologicalSex;
  heightCm: number;
  weightKg: number;
  goal: TrainingGoal;
  activityLevel: ActivityLevel;
  injuries: string;
  medicalNotes: string;
  equipmentAccess: EquipmentAccess;
  sessionDurationMinutes: number;
  daysPerWeek: number;
  planDurationWeeks: number;
};

export type ExerciseGuide = {
  name: string;
  sets: string;
  reps: string;
  instruction: string;
};

export type PlanDay = {
  day: string;
  focus: string;
  estimatedDurationMinutes: number;
  exercises: ExerciseGuide[];
};

export type GeneratedPlan = {
  id: string;
  title: string;
  planDurationWeeks: number;
  weeklyBlocks: Array<{
    week: number;
    focus: string;
    notes: string;
  }>;
  profileSummary: {
    age: number;
    sex: BiologicalSex;
    heightCm: number;
    weightKg: number;
    bmi: number;
    activityLevel: ActivityLevel;
    injuries: string;
    equipmentAccess: EquipmentAccess;
    sessionDurationMinutes: number;
  };
  goal: TrainingGoal;
  schedule: PlanDay[];
};
