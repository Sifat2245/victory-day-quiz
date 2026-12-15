import { requireAdmin, resetAttempt, review, submissionDetail } from "@/server/admin";
import { ApiError, handle, json, readBody, UUID } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

async function authorisedId({ params }: Context) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) throw new ApiError(404, "Not found.");
  return id;
}

export const GET = handle(async (_request: Request, context: Context) =>
  json(await submissionDetail(await authorisedId(context))),
);

export const PATCH = handle(async (request: Request, context: Context) => {
  const id = await authorisedId(context);
  await review(id, await readBody(request));
  return json({ ok: true });
});

export const DELETE = handle(async (_request: Request, context: Context) => {
  await resetAttempt(await authorisedId(context));
  return json({ ok: true });
});
