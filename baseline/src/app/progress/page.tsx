import { AppShell, Card } from "@/components/AppShell";
import { SampleBanner } from "@/components/SampleBanner";
import { SignedOut } from "@/components/SignedOut";
import { WeightForm } from "@/components/WeightForm";
import { loadViewer } from "@/lib/page-data";
import { daySeries } from "@/lib/store";
import { displayWeight, round1, todayStamp } from "@/lib/units";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const series = await daySeries(viewer.owner, todayStamp(), 14);
  return (
    <AppShell name={viewer.name}>
      <SampleBanner show={viewer.profile.sample_data} />
      <div className="grid gap-4">
        <Card>
          <h2 className="text-lg font-semibold">Last 14 days</h2>
          <p className="mt-1 text-sm text-muted">
            Protein, calories, training volume, and body weight on one timeline.
          </p>
          <Chart
            label="Protein (g)"
            values={series.map((day) => day.protein)}
            days={series.map((day) => day.day)}
          />
          <Chart
            label="Calories"
            values={series.map((day) => day.kcal)}
            days={series.map((day) => day.day)}
          />
          <Chart
            label={`Training volume (${viewer.profile.unit})`}
            values={series.map((day) => displayWeight(day.volume_kg, viewer.profile.unit))}
            days={series.map((day) => day.day)}
          />
          <Chart
            label={`Body weight (${viewer.profile.unit})`}
            values={series.map((day) =>
              day.weight_kg == null ? 0 : displayWeight(day.weight_kg, viewer.profile.unit),
            )}
            days={series.map((day) => day.day)}
          />
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Log body weight</h2>
          <WeightForm day={todayStamp()} unit={viewer.profile.unit} />
          <ul className="mt-4 space-y-1 text-sm">
            {series
              .filter((day) => day.weight_kg != null)
              .map((day) => (
                <li key={day.day}>
                  {day.day}: {displayWeight(day.weight_kg ?? 0, viewer.profile.unit)} {viewer.profile.unit}
                  {" · "}
                  {round1(day.protein)} g protein · {Math.round(day.kcal)} kcal
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}

function Chart({ label, values, days }: { label: string; values: number[]; days: string[] }) {
  const max = Math.max(...values, 1);
  const width = 560;
  const height = 120;
  const points = values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * (width - 16) + 8;
      const y = height - 12 - (value / max) * (height - 24);
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <div className="mt-4">
      <p className="text-sm font-medium">{label}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-1 w-full" role="img" aria-label={label}>
        <polyline fill="none" stroke="#1f6b4a" strokeWidth="3" points={points} />
      </svg>
      <p className="text-xs text-muted">
        {days[0]} to {days.at(-1)} · high {Math.round(max * 10) / 10}
      </p>
    </div>
  );
}
