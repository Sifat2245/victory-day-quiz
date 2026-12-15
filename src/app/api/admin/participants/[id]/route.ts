import { removeParticipant, requireAdmin } from "@/server/admin";
import { ApiError, handle, json, UUID } from "@/server/http";

export const DELETE = handle(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) throw new ApiError(404, "Not found.");
  await removeParticipant(id);
  return json({ ok: true });
});
