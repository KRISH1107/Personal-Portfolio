import { AppShell } from "@/components/AppShell";
import { SampleBanner } from "@/components/SampleBanner";
import { SignedOut } from "@/components/SignedOut";
import { TrainForm } from "@/components/TrainForm";
import { loadViewer } from "@/lib/page-data";
import { listExercises, listSessions } from "@/lib/store";
import { todayStamp } from "@/lib/units";

export const dynamic = "force-dynamic";

export default async function TrainPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const day = todayStamp();
  const [exercises, sessions] = await Promise.all([
    listExercises(),
    listSessions(viewer.owner, day),
  ]);
  return (
    <AppShell name={viewer.name}>
      <SampleBanner show={viewer.profile.sample_data} />
      <TrainForm day={day} unit={viewer.profile.unit} exercises={exercises} initialSessions={sessions} />
    </AppShell>
  );
}
