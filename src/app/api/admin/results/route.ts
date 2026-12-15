import { releaseResults, requireAdmin } from "@/server/admin";
import { handle, json, readBody } from "@/server/http";

export const PUT = handle(async (request: Request) => {
  await requireAdmin();
  await releaseResults((await readBody(request)).released === true);
  return json({ ok: true });
});
