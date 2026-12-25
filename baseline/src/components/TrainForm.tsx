"use client";

import { useMemo, useState } from "react";
import { Card } from "./AppShell";
import type { Exercise, Unit, WorkoutSession } from "@/lib/types";
import { displayWeight } from "@/lib/units";

export function TrainForm({
  day,
  unit,
  exercises,
  initialSessions,
}: {
  day: string;
  unit: Unit;
  exercises: Exercise[];
  initialSessions: WorkoutSession[];
}) {
  const [sessions, setSessions] = useState(initialSessions);
  const [exerciseId, setExerciseId] = useState(exercises[0]?.id ?? "");
  const [reps, setReps] = useState("5");
  const [weight, setWeight] = useState(unit === "lb" ? "135" : "60");
  const [error, setError] = useState("");
  const selected = useMemo(
    () => exercises.find((exercise) => exercise.id === exerciseId),
    [exerciseId, exercises],
  );

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/sets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, exerciseId, reps: Number(reps), weight: Number(weight) }),
    });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error ?? "Could not save that set.");
      return;
    }
    setSessions(body.sessions);
  }

  async function remove(id: string) {
    await fetch(`/api/sets/${id}`, { method: "DELETE" });
    setSessions((current) =>
      current.map((session) => ({
        ...session,
        sets: session.sets.filter((set) => set.id !== id),
      })),
    );
  }

  const sets = sessions.flatMap((session) => session.sets);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <h2 className="text-lg font-semibold">Log a set</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm">
            Exercise
            <select
              value={exerciseId}
              onChange={(event) => setExerciseId(event.target.value)}
              className="w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2"
            >
              {exercises.map((exercise) => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name} · {exercise.muscle}
                </option>
              ))}
            </select>
          </label>
          {selected ? <p className="text-sm text-muted">{selected.cue}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <label className="grid min-w-0 gap-1 text-sm">
              Reps
              <input
                value={reps}
                onChange={(event) => setReps(event.target.value)}
                inputMode="numeric"
                className="w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2"
              />
            </label>
            <label className="grid min-w-0 gap-1 text-sm">
              Weight ({unit})
              <input
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                inputMode="decimal"
                className="w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2"
              />
            </label>
          </div>
          {error ? <p className="text-sm text-warn">{error}</p> : null}
          <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white">
            Save set
          </button>
        </form>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold">Today</h2>
        {sets.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No sets yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {sets.map((set) => (
              <li key={set.id} className="flex items-center justify-between gap-3">
                <span>
                  {set.exercise_name}: {set.reps} × {displayWeight(set.weight_kg, unit)} {unit}
                </span>
                <button type="button" onClick={() => remove(set.id)} className="text-muted">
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
