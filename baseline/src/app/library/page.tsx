import { AppShell, Card } from "@/components/AppShell";
import { SignedOut } from "@/components/SignedOut";
import { loadViewer } from "@/lib/page-data";
import { listExercises } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const exercises = await listExercises();
  const muscles = [...new Set(exercises.map((exercise) => exercise.muscle))];
  return (
    <AppShell name={viewer.name}>
      <div className="grid gap-4">
        {muscles.map((muscle) => (
          <Card key={muscle}>
            <h2 className="text-lg font-semibold">{muscle}</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {exercises
                .filter((exercise) => exercise.muscle === muscle)
                .map((exercise) => (
                  <li key={exercise.id}>
                    <p className="font-medium">
                      {exercise.name} · {exercise.equipment}
                    </p>
                    <p className="text-muted">{exercise.cue}</p>
                  </li>
                ))}
            </ul>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
