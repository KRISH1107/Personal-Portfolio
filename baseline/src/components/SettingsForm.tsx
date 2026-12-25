"use client";

import { useState } from "react";
import { Card } from "./AppShell";
import type { Profile } from "@/lib/types";

export function SettingsForm({ profile }: { profile: Profile }) {
  const [form, setForm] = useState(profile);
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = await response.json();
    setMessage(response.ok ? "Goals saved." : (body.error ?? "Could not save goals."));
    if (response.ok) setForm(body.profile);
  }

  async function clearSample() {
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clearLogs: true }),
    });
    const body = await response.json();
    if (response.ok) {
      window.location.reload();
      return;
    }
    setMessage(body.error ?? "Could not clear the sample week.");
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">Daily goals</h2>
      <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Calories" value={form.calorie_goal} onChange={(value) => setForm({ ...form, calorie_goal: value })} />
        <Field label="Protein (g)" value={form.protein_goal} onChange={(value) => setForm({ ...form, protein_goal: value })} />
        <Field label="Carbs (g)" value={form.carb_goal} onChange={(value) => setForm({ ...form, carb_goal: value })} />
        <Field label="Fat (g)" value={form.fat_goal} onChange={(value) => setForm({ ...form, fat_goal: value })} />
        <label className="grid gap-1 text-sm">
          Units
          <select
            value={form.unit}
            onChange={(event) => setForm({ ...form, unit: event.target.value === "kg" ? "kg" : "lb" })}
            className="rounded-xl border border-line bg-paper px-3 py-2"
          >
            <option value="lb">Pounds</option>
            <option value="kg">Kilograms</option>
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm text-white">
            Save goals
          </button>
        </div>
      </form>
      {profile.sample_data || form.sample_data ? (
        <button type="button" onClick={clearSample} className="mt-4 text-sm text-accent">
          Clear sample week
        </button>
      ) : null}
      {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        inputMode="numeric"
        className="rounded-xl border border-line bg-paper px-3 py-2"
      />
    </label>
  );
}
