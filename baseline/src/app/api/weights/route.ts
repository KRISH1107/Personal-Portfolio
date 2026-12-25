import { requireOwner, json } from "@/lib/api";
import { ensureProfile, upsertWeight } from "@/lib/store";
import { isDateStamp, lbToKg } from "@/lib/units";
import { asNumber, asString } from "@/lib/validate";

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const profile = await ensureProfile(owner);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const day = asString(body?.day, 10);
  const weight = asNumber(body?.weight);
  if (!day || !isDateStamp(day) || weight == null || weight <= 0 || weight > 1000) {
    return json({ error: "Enter a body weight for that day." }, 400);
  }
  const weightKg = profile.unit === "lb" ? lbToKg(weight) : weight;
  await upsertWeight(owner, day, weightKg);
  return json({ ok: true });
}
