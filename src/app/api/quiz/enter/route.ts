import { clientIp, handle, json, readBody } from "@/server/http";
import { reenter } from "@/server/quiz";

export const POST = handle(async (request) => {
  await reenter(await readBody(request), {
    ip: clientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
  return json({ ok: true });
});
