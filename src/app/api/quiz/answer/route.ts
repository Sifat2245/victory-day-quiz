import { handle, json, readBody } from "@/server/http";
import { answer } from "@/server/quiz";

export const POST = handle(async (request: Request) => {
  await answer(await readBody(request));
  return json({ ok: true });
});
