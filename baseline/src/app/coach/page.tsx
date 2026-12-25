import { AppShell } from "@/components/AppShell";
import { CoachForm } from "@/components/CoachForm";
import { SampleBanner } from "@/components/SampleBanner";
import { SignedOut } from "@/components/SignedOut";
import { loadViewer } from "@/lib/page-data";

export const dynamic = "force-dynamic";

export default async function CoachPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  const modelReady = Boolean(process.env.OPENAI_API_KEY?.trim());
  return (
    <AppShell name={viewer.name}>
      <SampleBanner show={viewer.profile.sample_data} />
      <CoachForm modelReady={modelReady} />
    </AppShell>
  );
}
