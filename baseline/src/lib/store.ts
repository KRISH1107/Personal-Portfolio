import { sql } from "./db";
import type {
  DayPoint,
  Exercise,
  Food,
  FoodLog,
  Profile,
  Unit,
  WorkoutSession,
  WorkoutSet,
} from "./types";
import { shiftStamp, todayStamp } from "./units";
import { newId } from "./validate";

type ProfileRow = {
  owner: string;
  unit: string;
  calorie_goal: number;
  protein_goal: number;
  carb_goal: number;
  fat_goal: number;
  sample_data: boolean;
};

function dayText(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function asProfile(row: ProfileRow): Profile {
  return {
    owner: row.owner,
    unit: row.unit === "kg" ? "kg" : "lb",
    calorie_goal: Number(row.calorie_goal),
    protein_goal: Number(row.protein_goal),
    carb_goal: Number(row.carb_goal),
    fat_goal: Number(row.fat_goal),
    sample_data: Boolean(row.sample_data),
  };
}

export async function ensureProfile(owner: string): Promise<Profile> {
  const existing = await sql<ProfileRow>("select * from profiles where owner = $1", [owner]);
  if (existing[0]) return asProfile(existing[0]);
  await sql(
    "insert into profiles (owner, sample_data) values ($1, true) on conflict (owner) do nothing",
    [owner],
  );
  await seedSampleWeek(owner);
  const created = await sql<ProfileRow>("select * from profiles where owner = $1", [owner]);
  return asProfile(created[0]);
}

export async function updateProfile(
  owner: string,
  patch: {
    unit: Unit;
    calorie_goal: number;
    protein_goal: number;
    carb_goal: number;
    fat_goal: number;
  },
): Promise<Profile> {
  await ensureProfile(owner);
  await sql(
    `update profiles
     set unit = $2, calorie_goal = $3, protein_goal = $4, carb_goal = $5, fat_goal = $6
     where owner = $1`,
    [owner, patch.unit, patch.calorie_goal, patch.protein_goal, patch.carb_goal, patch.fat_goal],
  );
  const rows = await sql<ProfileRow>("select * from profiles where owner = $1", [owner]);
  return asProfile(rows[0]);
}

export async function listExercises(): Promise<Exercise[]> {
  return sql<Exercise>("select id, name, muscle, equipment, cue from exercises order by muscle, name");
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const rows = await sql<Exercise>(
    "select id, name, muscle, equipment, cue from exercises where id = $1",
    [id],
  );
  return rows[0] ?? null;
}

export async function searchLocalFoods(query: string): Promise<Food[]> {
  const needle = `%${query.toLowerCase()}%`;
  return sql<Food>(
    `select id, source, name, brand, kcal_100, protein_100, carb_100, fat_100
     from foods
     where lower(name) like $1 or lower(brand) like $1
     order by case when source = 'sample' then 1 else 0 end, name
     limit 12`,
    [needle],
  );
}

export async function upsertFood(food: Food): Promise<void> {
  await sql(
    `insert into foods (id, source, name, brand, kcal_100, protein_100, carb_100, fat_100)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     on conflict (id) do update set
       name = excluded.name,
       brand = excluded.brand,
       kcal_100 = excluded.kcal_100,
       protein_100 = excluded.protein_100,
       carb_100 = excluded.carb_100,
       fat_100 = excluded.fat_100`,
    [
      food.id,
      food.source,
      food.name,
      food.brand,
      food.kcal_100,
      food.protein_100,
      food.carb_100,
      food.fat_100,
    ],
  );
}

export async function getFood(id: string): Promise<Food | null> {
  const rows = await sql<Food>(
    "select id, source, name, brand, kcal_100, protein_100, carb_100, fat_100 from foods where id = $1",
    [id],
  );
  return rows[0] ?? null;
}

function macrosFor(food: Food, grams: number) {
  const scale = grams / 100;
  return {
    kcal: food.kcal_100 * scale,
    protein: food.protein_100 * scale,
    carb: food.carb_100 * scale,
    fat: food.fat_100 * scale,
  };
}

export async function listFoodLogs(owner: string, day: string): Promise<FoodLog[]> {
  const rows = await sql<FoodLog & { eaten_on: string | Date }>(
    `select l.id as log_id, l.eaten_on::text as eaten_on, l.grams,
            f.id, f.source, f.name, f.brand, f.kcal_100, f.protein_100, f.carb_100, f.fat_100
     from food_logs l
     join foods f on f.id = l.food_id
     where l.owner = $1 and l.eaten_on = $2
     order by l.created_at`,
    [owner, day],
  );
  return rows.map((row) => {
    const food: Food = {
      id: row.id,
      source: row.source,
      name: row.name,
      brand: row.brand,
      kcal_100: Number(row.kcal_100),
      protein_100: Number(row.protein_100),
      carb_100: Number(row.carb_100),
      fat_100: Number(row.fat_100),
    };
    const grams = Number(row.grams);
    return {
      ...food,
      log_id: row.log_id,
      eaten_on: dayText(row.eaten_on),
      grams,
      ...macrosFor(food, grams),
    };
  });
}

export async function addFoodLog(owner: string, day: string, foodId: string, grams: number) {
  await sql(
    "insert into food_logs (id, owner, eaten_on, food_id, grams) values ($1, $2, $3, $4, $5)",
    [newId(), owner, day, foodId, grams],
  );
}

export async function deleteFoodLog(owner: string, logId: string) {
  await sql("delete from food_logs where owner = $1 and id = $2", [owner, logId]);
}

export async function listSessions(owner: string, day: string): Promise<WorkoutSession[]> {
  const sessions = await sql<{ id: string; performed_on: string; title: string; notes: string }>(
    `select id, performed_on::text as performed_on, title, notes
     from workout_sessions
     where owner = $1 and performed_on = $2
     order by created_at`,
    [owner, day],
  );
  const result: WorkoutSession[] = [];
  for (const session of sessions) {
    const sets = await sql<WorkoutSet>(
      `select s.id, s.session_id, s.exercise_id, e.name as exercise_name, e.muscle,
              s.set_index, s.reps, s.weight_kg
       from workout_sets s
       join exercises e on e.id = s.exercise_id
       where s.session_id = $1 and s.owner = $2
       order by s.created_at, s.set_index`,
      [session.id, owner],
    );
    result.push({
      id: session.id,
      performed_on: dayText(session.performed_on),
      title: session.title,
      notes: session.notes,
      sets: sets.map((set) => ({
        ...set,
        set_index: Number(set.set_index),
        reps: Number(set.reps),
        weight_kg: Number(set.weight_kg),
      })),
    });
  }
  return result;
}

export async function addSet(input: {
  owner: string;
  day: string;
  exerciseId: string;
  reps: number;
  weightKg: number;
}) {
  const open = await sql<{ id: string }>(
    `select id from workout_sessions
     where owner = $1 and performed_on = $2
     order by created_at desc
     limit 1`,
    [input.owner, input.day],
  );
  let sessionId = open[0]?.id;
  if (!sessionId) {
    sessionId = newId();
    await sql(
      "insert into workout_sessions (id, owner, performed_on, title) values ($1, $2, $3, $4)",
      [sessionId, input.owner, input.day, "Workout"],
    );
  }
  const count = await sql<{ n: string }>(
    "select count(*)::text as n from workout_sets where session_id = $1 and exercise_id = $2",
    [sessionId, input.exerciseId],
  );
  await sql(
    `insert into workout_sets (id, session_id, owner, exercise_id, set_index, reps, weight_kg)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      newId(),
      sessionId,
      input.owner,
      input.exerciseId,
      Number(count[0]?.n ?? 0) + 1,
      input.reps,
      input.weightKg,
    ],
  );
}

export async function deleteSet(owner: string, setId: string) {
  await sql("delete from workout_sets where owner = $1 and id = $2", [owner, setId]);
}

export async function upsertWeight(owner: string, day: string, weightKg: number) {
  await sql(
    `insert into body_weights (owner, weighed_on, weight_kg)
     values ($1, $2, $3)
     on conflict (owner, weighed_on) do update set weight_kg = excluded.weight_kg`,
    [owner, day, weightKg],
  );
}

export async function daySeries(owner: string, endDay: string, days: number): Promise<DayPoint[]> {
  const start = shiftStamp(endDay, -(days - 1));
  const foods = await sql<{ day: string; kcal: number; protein: number; carb: number; fat: number }>(
    `select l.eaten_on::text as day,
            coalesce(sum(f.kcal_100 * l.grams / 100), 0) as kcal,
            coalesce(sum(f.protein_100 * l.grams / 100), 0) as protein,
            coalesce(sum(f.carb_100 * l.grams / 100), 0) as carb,
            coalesce(sum(f.fat_100 * l.grams / 100), 0) as fat
     from food_logs l
     join foods f on f.id = l.food_id
     where l.owner = $1 and l.eaten_on between $2 and $3
     group by l.eaten_on`,
    [owner, start, endDay],
  );
  const volume = await sql<{ day: string; volume_kg: number }>(
    `select ws.performed_on::text as day,
            coalesce(sum(s.reps * s.weight_kg), 0) as volume_kg
     from workout_sets s
     join workout_sessions ws on ws.id = s.session_id
     where s.owner = $1 and ws.performed_on between $2 and $3
     group by ws.performed_on`,
    [owner, start, endDay],
  );
  const weights = await sql<{ day: string; weight_kg: number }>(
    `select weighed_on::text as day, weight_kg
     from body_weights
     where owner = $1 and weighed_on between $2 and $3`,
    [owner, start, endDay],
  );
  const foodMap = new Map(foods.map((row) => [dayText(row.day), row]));
  const volumeMap = new Map(volume.map((row) => [dayText(row.day), Number(row.volume_kg)]));
  const weightMap = new Map(weights.map((row) => [dayText(row.day), Number(row.weight_kg)]));
  const points: DayPoint[] = [];
  for (let i = 0; i < days; i += 1) {
    const day = shiftStamp(start, i);
    const food = foodMap.get(day);
    points.push({
      day,
      kcal: Number(food?.kcal ?? 0),
      protein: Number(food?.protein ?? 0),
      carb: Number(food?.carb ?? 0),
      fat: Number(food?.fat ?? 0),
      volume_kg: volumeMap.get(day) ?? 0,
      weight_kg: weightMap.get(day) ?? null,
    });
  }
  return points;
}

export async function recentSessions(owner: string, limit: number) {
  return sql<{ performed_on: string; title: string; sets: string; volume_kg: number }>(
    `select ws.performed_on::text as performed_on, ws.title,
            count(s.id)::text as sets,
            coalesce(sum(s.reps * s.weight_kg), 0) as volume_kg
     from workout_sessions ws
     left join workout_sets s on s.session_id = ws.id
     where ws.owner = $1
     group by ws.id
     order by ws.performed_on desc, ws.created_at desc
     limit $2`,
    [owner, limit],
  );
}

export async function hitRate(owner: string, kind: string, limit: number, windowMinutes: number) {
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();
  const rows = await sql<{ n: string }>(
    `select count(*)::text as n from usage_events
     where owner = $1 and kind = $2 and created_at > $3`,
    [owner, kind, since],
  );
  return Number(rows[0]?.n ?? 0) >= limit;
}

export async function recordHit(owner: string, kind: string) {
  await sql("insert into usage_events (id, owner, kind) values ($1, $2, $3)", [newId(), owner, kind]);
}

export async function clearLogs(owner: string) {
  await sql("delete from workout_sets where owner = $1", [owner]);
  await sql("delete from workout_sessions where owner = $1", [owner]);
  await sql("delete from food_logs where owner = $1", [owner]);
  await sql("delete from body_weights where owner = $1", [owner]);
  await sql("update profiles set sample_data = false where owner = $1", [owner]);
}

async function seedSampleWeek(owner: string) {
  const end = todayStamp();
  const foods = [
    ["sample-oats", 80],
    ["sample-greek-yogurt", 200],
    ["sample-chicken-breast", 180],
    ["sample-white-rice", 250],
    ["sample-broccoli", 120],
    ["sample-banana", 120],
  ] as const;
  const lifts = [
    ["back-squat", 5, 100],
    ["bench-press", 5, 70],
    ["barbell-row", 8, 60],
  ] as const;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = shiftStamp(end, -offset);
    for (const [foodId, grams] of foods) {
      await sql(
        "insert into food_logs (id, owner, eaten_on, food_id, grams) values ($1, $2, $3, $4, $5)",
        [newId(), owner, day, foodId, grams + (offset % 3) * 10],
      );
    }
    if (offset % 2 === 0) {
      const sessionId = newId();
      await sql(
        "insert into workout_sessions (id, owner, performed_on, title) values ($1, $2, $3, $4)",
        [sessionId, owner, day, "Sample session"],
      );
      let index = 1;
      for (const [exerciseId, reps, kg] of lifts) {
        for (let set = 0; set < 3; set += 1) {
          await sql(
            `insert into workout_sets (id, session_id, owner, exercise_id, set_index, reps, weight_kg)
             values ($1, $2, $3, $4, $5, $6, $7)`,
            [newId(), sessionId, owner, exerciseId, index, reps, kg - offset],
          );
          index += 1;
        }
      }
    }
    await sql(
      `insert into body_weights (owner, weighed_on, weight_kg)
       values ($1, $2, $3)
       on conflict (owner, weighed_on) do nothing`,
      [owner, day, 82.4 - offset * 0.05],
    );
  }
}
