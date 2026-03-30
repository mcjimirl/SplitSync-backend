import type { ExerciseGuide, GeneratedPlan, SplitRequest, TrainingGoal } from "../types/workout.js";

const focusByGoal: Record<TrainingGoal, string[]> = {
  strength: ["Lower Strength", "Upper Strength", "Posterior Chain", "Power Assistance"],
  hypertrophy: ["Push", "Pull", "Legs", "Upper", "Lower"],
  fat_loss: ["Full Body Circuit", "Conditioning + Core", "Metabolic Strength", "Cardio Mix"],
};

const exerciseLibrary: Record<TrainingGoal, ExerciseGuide[]> = {
  strength: [
    { name: "Back Squat", sets: "4", reps: "4-6", instruction: "Brace core, keep chest up, and drive through mid-foot." },
    { name: "Bench Press", sets: "4", reps: "4-6", instruction: "Retract shoulders and keep wrists stacked over elbows." },
    { name: "Romanian Deadlift", sets: "3", reps: "6-8", instruction: "Hinge from hips and maintain neutral spine throughout." },
    { name: "Overhead Press", sets: "3", reps: "5-6", instruction: "Squeeze glutes and press bar in a vertical line." },
  ],
  hypertrophy: [
    { name: "Dumbbell Incline Press", sets: "4", reps: "8-12", instruction: "Lower slowly and press with controlled tempo." },
    { name: "Lat Pulldown", sets: "4", reps: "10-12", instruction: "Pull elbows toward hips and avoid swinging torso." },
    { name: "Leg Press", sets: "4", reps: "10-15", instruction: "Control depth and keep knees tracking with toes." },
    { name: "Cable Row", sets: "3", reps: "10-12", instruction: "Lead with elbows and pause briefly at contraction." },
  ],
  fat_loss: [
    { name: "Bodyweight Squat", sets: "3", reps: "12-20", instruction: "Keep heels grounded and maintain smooth breathing." },
    { name: "Kettlebell Swing", sets: "4", reps: "12-15", instruction: "Generate power from hips, not lower back." },
    { name: "Push-up", sets: "3", reps: "8-15", instruction: "Keep body in one line and lower chest fully." },
    { name: "Mountain Climbers", sets: "4", reps: "30 sec", instruction: "Drive knees quickly while keeping core tight." },
  ],
};

function estimateBmi(heightCm: number, weightKg: number) {
  const heightMeters = heightCm / 100;
  return Number((weightKg / (heightMeters * heightMeters)).toFixed(1));
}

function pickExercises(goal: TrainingGoal, equipmentAccess: SplitRequest["equipmentAccess"]) {
  const source = exerciseLibrary[goal];
  if (equipmentAccess === "bodyweight_only") {
    return source.map((exercise) =>
      exercise.name.includes("Dumbbell") || exercise.name.includes("Bench") || exercise.name.includes("Kettlebell")
        ? { ...exercise, name: "Bodyweight Alternative", instruction: "Perform a bodyweight variation of this movement safely." }
        : exercise,
    );
  }
  return source;
}

export function generateWeeklyPlan(payload: SplitRequest): GeneratedPlan {
  const choices = focusByGoal[payload.goal];
  const allExercises = pickExercises(payload.goal, payload.equipmentAccess);

  const schedule = Array.from({ length: payload.daysPerWeek }).map((_, index) => {
    const first = allExercises[index % allExercises.length];
    const second = allExercises[(index + 1) % allExercises.length];
    const third = allExercises[(index + 2) % allExercises.length];

    return {
      day: `Day ${index + 1}`,
      focus: choices[index % choices.length],
      estimatedDurationMinutes: payload.sessionDurationMinutes,
      exercises: [first, second, third],
    };
  });

  const weeklyBlocks = Array.from({ length: payload.planDurationWeeks }).map((_, index) => ({
    week: index + 1,
    focus: index % 4 === 3 ? "Recovery and technique week" : "Progressive overload week",
    notes:
      index % 4 === 3
        ? "Reduce intensity by 10-15%, improve movement quality."
        : "Increase load or reps gradually while keeping good form.",
  }));

  return {
    id: crypto.randomUUID(),
    title: `${payload.goal.replace("_", " ")} plan (${payload.daysPerWeek} days/week for ${payload.planDurationWeeks} weeks)`,
    planDurationWeeks: payload.planDurationWeeks,
    weeklyBlocks,
    profileSummary: {
      age: payload.age,
      sex: payload.sex,
      heightCm: payload.heightCm,
      weightKg: payload.weightKg,
      bmi: estimateBmi(payload.heightCm, payload.weightKg),
      activityLevel: payload.activityLevel,
      injuries: payload.injuries,
      equipmentAccess: payload.equipmentAccess,
      sessionDurationMinutes: payload.sessionDurationMinutes,
    },
    goal: payload.goal,
    schedule,
  };
}
