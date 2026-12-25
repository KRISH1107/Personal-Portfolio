import { ownerId, viewerFromRequest } from "./viewer";

export async function requireOwner(request: Request): Promise<string | Response> {
  const identity = await viewerFromRequest(request);
  if (identity instanceof Response) return identity;
  const owner = ownerId(identity);
  if (!owner) {
    return Response.json({ error: "This action needs a signed-in person." }, { status: 403 });
  }
  return owner;
}

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
