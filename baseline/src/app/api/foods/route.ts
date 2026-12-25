import { requireOwner, json } from "@/lib/api";
import { searchFoods } from "@/lib/food-search";
import { ensureProfile, hitRate, recordHit } from "@/lib/store";
import { asString } from "@/lib/validate";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  await ensureProfile(owner);
  const query = asString(new URL(request.url).searchParams.get("q") ?? "", 80);
  if (!query) return json({ error: "Enter a food name." }, 400);
  if (await hitRate(owner, "food-search", 40, 60)) {
    return json({ error: "Food search limit reached. Try again in a bit." }, 429);
  }
  await recordHit(owner, "food-search");
  const result = await searchFoods(query);
  return json(result);
}
