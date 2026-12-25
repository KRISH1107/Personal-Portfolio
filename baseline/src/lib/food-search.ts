import { searchLocalFoods, upsertFood } from "./store";
import type { Food } from "./types";

type UsdaNutrient = {
  nutrientId?: number;
  nutrientNumber?: string;
  value?: number;
  amount?: number;
  nutrient?: { id?: number; number?: string };
};

type UsdaFood = {
  fdcId: number;
  description: string;
  brandOwner?: string;
  foodNutrients?: UsdaNutrient[];
};

function nutrientValue(food: UsdaFood, ids: number[], numbers: string[]): number | null {
  for (const nutrient of food.foodNutrients ?? []) {
    const id = nutrient.nutrientId ?? nutrient.nutrient?.id;
    const number = nutrient.nutrientNumber ?? nutrient.nutrient?.number;
    if ((id && ids.includes(id)) || (number && numbers.includes(number))) {
      const value = nutrient.value ?? nutrient.amount;
      if (typeof value === "number" && Number.isFinite(value)) return value;
    }
  }
  return null;
}

function toFood(food: UsdaFood): Food | null {
  const kcal =
    nutrientValue(food, [1008, 2047, 2048], ["208"]) ??
    (() => {
      const kj = nutrientValue(food, [1062], ["268"]);
      return kj == null ? null : kj / 4.184;
    })();
  const protein = nutrientValue(food, [1003], ["203"]);
  const fat = nutrientValue(food, [1004], ["204"]);
  const carb = nutrientValue(food, [1005], ["205"]);
  if (kcal == null || protein == null || fat == null || carb == null) return null;
  return {
    id: `usda-${food.fdcId}`,
    source: "usda",
    name: food.description,
    brand: food.brandOwner ?? "",
    kcal_100: kcal,
    protein_100: protein,
    carb_100: carb,
    fat_100: fat,
  };
}

export function foodSourceLabel(): "usda" | "sample" {
  return process.env.USDA_FDC_API_KEY?.trim() ? "usda" : "sample";
}

export async function searchFoods(query: string): Promise<{ foods: Food[]; source: "usda" | "sample" }> {
  const key = process.env.USDA_FDC_API_KEY?.trim() ?? "";
  if (key === "") {
    return { foods: await searchLocalFoods(query), source: "sample" };
  }

  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("api_key", key);
  url.searchParams.set("query", query);
  url.searchParams.set("pageSize", "8");
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    return { foods: await searchLocalFoods(query), source: "sample" };
  }
  const body = (await response.json()) as { foods?: UsdaFood[] };
  const foods: Food[] = [];
  for (const item of body.foods ?? []) {
    const food = toFood(item);
    if (!food) continue;
    await upsertFood(food);
    foods.push(food);
  }
  if (foods.length === 0) {
    return { foods: await searchLocalFoods(query), source: "sample" };
  }
  return { foods, source: "usda" };
}
