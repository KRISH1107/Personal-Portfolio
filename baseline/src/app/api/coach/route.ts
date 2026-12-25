import { requireOwner, json } from "@/lib/api";
import { answerCoach } from "@/lib/coach";
import { ensureProfile, hitRate, recordHit } from "@/lib/store";
import { asString } from "@/lib/validate";

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const profile = await ensureProfile(owner);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const question = asString(body?.question, 500);
  if (!question) return json({ error: "Ask a question about your log, a lift, or a muscle." }, 400);
  if (await hitRate(owner, "coach", 30, 60)) {
    return json({ error: "Coach limit reached. Try again in a bit." }, 429);
  }
  await recordHit(owner, "coach");
  const result = await answerCoach(owner, profile, question);
  return json(result);
}
