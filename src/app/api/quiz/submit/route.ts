import { handle, json, readBody } from "@/server/http";
import { getState, submit } from "@/server/quiz";

export const POST = handle(async (request: Request) => {
  await submit(await readBody(request));
  return json(await getState());
});
