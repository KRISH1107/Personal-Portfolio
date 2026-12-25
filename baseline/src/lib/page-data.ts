import { viewerFromPage, ownerId } from "./viewer";
import { ensureProfile } from "./store";

export async function loadViewer() {
  const identity = await viewerFromPage();
  if (!identity.verified) {
    return { ok: false as const, reason: identity.reason };
  }
  const owner = ownerId(identity);
  if (!owner) {
    return { ok: false as const, reason: "not_a_person" };
  }
  const profile = await ensureProfile(owner);
  const name = identity.name || "Viewer";
  return { ok: true as const, owner, profile, name, simulated: identity.simulated };
}
