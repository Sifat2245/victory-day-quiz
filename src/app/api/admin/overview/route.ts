import { overview, requireAdmin } from "@/server/admin";
import { handle, json } from "@/server/http";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  await requireAdmin();
  return json(await overview());
});
