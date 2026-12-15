import { handle, json } from "@/server/http";
import { getState, startAttempt } from "@/server/quiz";

export const POST = handle(async () => {
  await startAttempt();
  return json(await getState());
});
