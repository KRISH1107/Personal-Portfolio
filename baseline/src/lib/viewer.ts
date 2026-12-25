import { headers } from "next/headers";
import { getIdentity, requireIdentity } from "../../cursor/identity";

export async function viewerFromRequest(request: Request) {
  return requireIdentity(request);
}

export async function viewerFromPage() {
  return getIdentity(await headers());
}

export function ownerId(identity: { kind: string; sub: string }): string | null {
  if (identity.kind !== "person") return null;
  return identity.sub;
}
