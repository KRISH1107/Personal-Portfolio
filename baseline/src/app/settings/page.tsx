import { AppShell } from "@/components/AppShell";
import { SettingsForm } from "@/components/SettingsForm";
import { SignedOut } from "@/components/SignedOut";
import { loadViewer } from "@/lib/page-data";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const viewer = await loadViewer();
  if (!viewer.ok) return <SignedOut />;
  return (
    <AppShell name={viewer.name}>
      <SettingsForm profile={viewer.profile} />
    </AppShell>
  );
}
