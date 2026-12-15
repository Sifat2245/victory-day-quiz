import { ApiError, handle, json, readBody, UUID } from "@/server/http";
import { recordEvent } from "@/server/quiz";
import { EVENT_TYPES } from "@/types/quiz";

type ClientEvent = (typeof EVENT_TYPES)[number];

export const POST = handle(async (request: Request) => {
  const body = await readBody(request);
  if (!UUID.test(String(body.id)) || !EVENT_TYPES.includes(body.type as ClientEvent)) throw new ApiError(400, "Bad event.");
  const number = (value: unknown, max: number) =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(Math.round(value), 0), max) : undefined;
  return json(
    await recordEvent({
      id: String(body.id),
      type: body.type as ClientEvent,
      questionId: number(body.questionId, 1000),
      durationMs: number(body.durationMs, 7_200_000),
      detail: typeof body.detail === "string" ? body.detail.slice(0, 120) : undefined,
    }),
  );
});
