import { requireOwner, json } from "@/lib/api";
import { clearLogs, ensureProfile, updateProfile } from "@/lib/store";
import { parseUnit } from "@/lib/units";
import { asNumber } from "@/lib/validate";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  return json({ profile: await ensureProfile(owner) });
}

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  await ensureProfile(owner);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (body?.clearLogs === true) {
    await clearLogs(owner);
    return json({ profile: await ensureProfile(owner) });
  }
  const calorie = asNumber(body?.calorie_goal);
  const protein = asNumber(body?.protein_goal);
  const carb = asNumber(body?.carb_goal);
  const fat = asNumber(body?.fat_goal);
  const unit = parseUnit(String(body?.unit ?? "lb"));
  if (
    calorie == null ||
    protein == null ||
    carb == null ||
    fat == null ||
    calorie < 800 ||
    calorie > 8000 ||
    protein < 20 ||
    protein > 400 ||
    carb < 0 ||
    carb > 800 ||
    fat < 10 ||
    fat > 300
  ) {
    return json({ error: "Check the goal ranges and try again." }, 400);
  }
  const profile = await updateProfile(owner, {
    unit,
    calorie_goal: Math.round(calorie),
    protein_goal: Math.round(protein),
    carb_goal: Math.round(carb),
    fat_goal: Math.round(fat),
  });
  return json({ profile });
}
