import { requireOwner, json } from "@/lib/api";
import { addSet, ensureProfile, getExercise, listSessions } from "@/lib/store";
import { isDateStamp, lbToKg, todayStamp } from "@/lib/units";
import { asNumber, asString } from "@/lib/validate";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const profile = await ensureProfile(owner);
  const day = new URL(request.url).searchParams.get("day") ?? todayStamp();
  if (!isDateStamp(day)) return json({ error: "Invalid day." }, 400);
  return json({ sessions: await listSessions(owner, day), unit: profile.unit });
}

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const profile = await ensureProfile(owner);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const day = asString(body?.day, 10);
  const exerciseId = asString(body?.exerciseId, 80);
  const reps = asNumber(body?.reps);
  const weight = asNumber(body?.weight);
  if (!day || !isDateStamp(day) || !exerciseId || reps == null || weight == null) {
    return json({ error: "Enter an exercise, reps, and weight." }, 400);
  }
  if (reps < 1 || reps > 100 || weight < 0 || weight > 1500) {
    return json({ error: "Reps must be 1 to 100, and weight must be 0 to 1500." }, 400);
  }
  const exercise = await getExercise(exerciseId);
  if (!exercise) return json({ error: "Unknown exercise." }, 404);
  const weightKg = profile.unit === "lb" ? lbToKg(weight) : weight;
  await addSet({ owner, day, exerciseId, reps: Math.round(reps), weightKg });
  return json({ sessions: await listSessions(owner, day), unit: profile.unit });
}
