import { AppShell } from "@/components/AppShell";
import { EatForm } from "@/components/EatForm";
import { SampleBanner } from "@/components/SampleBanner";
import { SignedOut } from "@/components/SignedOut";
import { foodSourceLabel } from "@/lib/food-search";
import { loadViewer } from "@/lib/page-data";
import { listFoodLogs } from "@/lib/store";
import { todayStamp } from "@/lib/units";

export const dynamic = "force-dynamic";

export default async function EatPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const day = todayStamp();
  const logs = await listFoodLogs(viewer.owner, day);
  return (
    <AppShell name={viewer.name}>
      <SampleBanner show={viewer.profile.sample_data} />
      <div className="min-w-0">
        <EatForm day={day} initialLogs={logs} source={foodSourceLabel()} />
      </div>
    </AppShell>
  );
}
