import { requireOwner, json } from "@/lib/api";
import { addFoodLog, ensureProfile, getFood, listFoodLogs } from "@/lib/store";
import { isDateStamp, todayStamp } from "@/lib/units";
import { asNumber, asString } from "@/lib/validate";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  await ensureProfile(owner);
  const day = new URL(request.url).searchParams.get("day") ?? todayStamp();
  if (!isDateStamp(day)) return json({ error: "Invalid day." }, 400);
  return json({ logs: await listFoodLogs(owner, day) });
}

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  await ensureProfile(owner);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const day = asString(body?.day, 10);
  const foodId = asString(body?.foodId, 80);
  const grams = asNumber(body?.grams);
  if (!day || !isDateStamp(day) || !foodId || grams == null || grams < 1 || grams > 5000) {
    return json({ error: "Choose a food and a serving between 1 and 5000 grams." }, 400);
  }
  const food = await getFood(foodId);
  if (!food) return json({ error: "That food is not in the catalog yet. Search again." }, 404);
  await addFoodLog(owner, day, foodId, grams);
  return json({ logs: await listFoodLogs(owner, day) });
}
