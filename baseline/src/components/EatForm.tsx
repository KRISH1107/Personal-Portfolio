"use client";

import { useState } from "react";
import { Card } from "./AppShell";
import type { Food, FoodLog } from "@/lib/types";

export function EatForm({
  day,
  initialLogs,
  source,
}: {
  day: string;
  initialLogs: FoodLog[];
  source: "usda" | "sample";
}) {
  const [query, setQuery] = useState("");
  const [grams, setGrams] = useState("100");
  const [results, setResults] = useState<Food[]>([]);
  const [logs, setLogs] = useState(initialLogs);
  const [activeSource, setActiveSource] = useState(source);
  const [error, setError] = useState("");

  async function search(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(`/api/foods?q=${encodeURIComponent(query)}`);
    const body = await response.json();
    if (!response.ok) {
      setError(body.error ?? "Search failed.");
      return;
    }
    setResults(body.foods);
    setActiveSource(body.source);
  }

  async function add(foodId: string) {
    setError("");
    const response = await fetch("/api/food-logs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, foodId, grams: Number(grams) }),
    });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error ?? "Could not log that food.");
      return;
    }
    setLogs(body.logs);
  }

  async function remove(id: string) {
    await fetch(`/api/food-logs/${id}`, { method: "DELETE" });
    setLogs((current) => current.filter((log) => log.log_id !== id));
  }

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <Card>
        <h2 className="text-lg font-semibold">Log food</h2>
        <p className="mt-1 text-sm text-muted">
          {activeSource === "usda"
            ? "Results come from USDA FoodData Central."
            : "Using the built-in food list. USDA search turns on when a FoodData Central key is set."}
        </p>
        <form onSubmit={search} className="mt-4 flex gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="chicken, oats, rice"
            className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2"
          />
          <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm text-white">
            Search
          </button>
        </form>
        <label className="mt-3 grid gap-1 text-sm">
          Grams
          <input
            value={grams}
            onChange={(event) => setGrams(event.target.value)}
            inputMode="decimal"
            className="w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2"
          />
        </label>
        {error ? <p className="mt-2 text-sm text-warn">{error}</p> : null}
        <ul className="mt-4 space-y-2">
          {results.map((food) => (
            <li key={food.id} className="flex items-center justify-between gap-3 text-sm">
              <span>
                {food.name}
                {food.brand ? ` · ${food.brand}` : ""}
                <span className="block text-muted">
                  {Math.round(food.kcal_100)} kcal · P {food.protein_100} · C {food.carb_100} · F {food.fat_100} per 100 g
                </span>
              </span>
              <button type="button" onClick={() => add(food.id)} className="text-accent">
                Add
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold">Today</h2>
        {logs.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No meals logged.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {logs.map((log) => (
              <li key={log.log_id} className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words">
                  {log.name} · {Math.round(log.grams)} g · {Math.round(log.protein)} g protein
                </span>
                <button type="button" onClick={() => remove(log.log_id)} className="text-muted">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
