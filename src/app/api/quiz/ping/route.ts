import { handle, json } from "@/server/http";
import { ping } from "@/server/quiz";

export const POST = handle(async () => json(await ping()));
