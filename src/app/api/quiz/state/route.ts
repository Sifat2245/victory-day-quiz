import { handle, json } from "@/server/http";
import { getState } from "@/server/quiz";

export const dynamic = "force-dynamic";

export const GET = handle(async () => json(await getState()));
