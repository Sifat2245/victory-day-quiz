import { requireAdmin, updateSettings } from "@/server/admin";
import { handle, json, readBody } from "@/server/http";

export const PUT = handle(async (request: Request) => {
  await requireAdmin();
  await updateSettings(await readBody(request));
  return json({ ok: true });
});
