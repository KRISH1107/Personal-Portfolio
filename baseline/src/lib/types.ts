export type Unit = "lb" | "kg";

export type Profile = {
  owner: string;
  unit: Unit;
  calorie_goal: number;
  protein_goal: number;
  carb_goal: number;
  fat_goal: number;
  sample_data: boolean;
};

export type Exercise = {
  id: string;
  name: string;
  muscle: string;
  equipment: string;
  cue: string;
};

export type Food = {
  id: string;
  source: string;
  name: string;
  brand: string;
  kcal_100: number;
  protein_100: number;
  carb_100: number;
  fat_100: number;
};

export type FoodLog = Food & {
  log_id: string;
  eaten_on: string;
  grams: number;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
};

export type WorkoutSet = {
  id: string;
  session_id: string;
  exercise_id: string;
  exercise_name: string;
  muscle: string;
  set_index: number;
  reps: number;
  weight_kg: number;
};

export type WorkoutSession = {
  id: string;
  performed_on: string;
  title: string;
  notes: string;
  sets: WorkoutSet[];
};

export type DayPoint = {
  day: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  volume_kg: number;
  weight_kg: number | null;
};
