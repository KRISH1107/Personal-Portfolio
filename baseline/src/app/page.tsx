import Link from "next/link";
import { AppShell, Card } from "@/components/AppShell";
import { SampleBanner } from "@/components/SampleBanner";
import { SignedOut } from "@/components/SignedOut";
import { loadViewer } from "@/lib/page-data";
import { daySeries, listFoodLogs, listSessions } from "@/lib/store";
import { displayWeight, round1, todayStamp } from "@/lib/units";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const day = todayStamp();
  const [foods, sessions, series] = await Promise.all([
    listFoodLogs(viewer.owner, day),
    listSessions(viewer.owner, day),
    daySeries(viewer.owner, day, 1),
  ]);
  const today = series[0];
  const sets = sessions.flatMap((session) => session.sets);
  const volume = sets.reduce((sum, set) => sum + set.reps * set.weight_kg, 0);

  return (
    <AppShell name={viewer.name}>
      <SampleBanner show={viewer.profile.sample_data} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Macro label="Calories" value={round1(today.kcal)} goal={viewer.profile.calorie_goal} unit="kcal" />
        <Macro label="Protein" value={round1(today.protein)} goal={viewer.profile.protein_goal} unit="g" />
        <Macro label="Carbs" value={round1(today.carb)} goal={viewer.profile.carb_goal} unit="g" />
        <Macro label="Fat" value={round1(today.fat)} goal={viewer.profile.fat_goal} unit="g" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today&apos;s food</h2>
            <Link href="/eat" className="text-sm text-accent">
              Log food
            </Link>
          </div>
          {foods.length === 0 ? (
            <p className="text-sm text-muted">Nothing logged yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {foods.map((food) => (
                <li key={food.log_id} className="flex justify-between gap-3">
                  <span>
                    {food.name} · {Math.round(food.grams)} g
                  </span>
                  <span>{Math.round(food.kcal)} kcal</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today&apos;s training</h2>
            <Link href="/train" className="text-sm text-accent">
              Log sets
            </Link>
          </div>
          <p className="mb-3 text-sm text-muted">
            {sets.length} sets · {displayWeight(volume, viewer.profile.unit)} {viewer.profile.unit} volume
          </p>
          {sets.length === 0 ? (
            <p className="text-sm text-muted">No sets logged today.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {sets.map((set) => (
                <li key={set.id}>
                  {set.exercise_name}: {set.reps} × {displayWeight(set.weight_kg, viewer.profile.unit)}{" "}
                  {viewer.profile.unit}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function Macro({
  label,
  value,
  goal,
  unit,
}: {
  label: string;
  value: number;
  goal: number;
  unit: string;
}) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  return (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold">
        {value}
        <span className="text-sm font-normal text-muted"> / {goal} {unit}</span>
      </p>
      <div className="mt-3 h-2 rounded-full bg-line">
        <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </Card>
  );
}
