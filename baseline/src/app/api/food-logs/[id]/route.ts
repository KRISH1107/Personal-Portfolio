import { requireOwner, json } from "@/lib/api";
import { deleteFoodLog } from "@/lib/store";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const { id } = await context.params;
  if (!id || id.length > 80) return json({ error: "Missing log." }, 400);
  await deleteFoodLog(owner, id);
  return json({ ok: true });
}
