"use client";

import { useState } from "react";
import type { Unit } from "@/lib/types";

export function WeightForm({ day, unit }: { day: string; unit: Unit }) {
  const [weight, setWeight] = useState("");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/weights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, weight: Number(weight) }),
    });
    const body = await response.json();
    if (response.ok) {
      window.location.reload();
      return;
    }
    setMessage(body.error ?? "Could not save.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-sm">
        Weight ({unit})
        <input
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          inputMode="decimal"
          className="rounded-xl border border-line bg-paper px-3 py-2"
        />
      </label>
      <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm text-white">
        Save weight
      </button>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
    </form>
  );
}
