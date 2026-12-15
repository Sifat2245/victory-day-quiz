import "server-only";
import { NextResponse } from "next/server";

/** An error whose message is safe to show to the person using the site. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Another website must not be able to act with a visitor's cookies. */
function assertSameOrigin(request: Request) {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("origin");
  if (!origin) return; // not a browser, so there are no cookies to abuse
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!URL.canParse(origin) || new URL(origin).host !== host) throw new ApiError(403, "অনুরোধটি গ্রহণ করা যায়নি।");
}

export function handle<Args extends unknown[]>(fn: (request: Request, ...args: Args) => Promise<Response>) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      assertSameOrigin(request);
      return await fn(request, ...args);
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status);
      console.error(error);
      return json({ error: "সার্ভারে সমস্যা হয়েছে। একটু পর আবার চেষ্টা করুন।" }, 500);
    }
  };
}

const MAX_BODY = 16_000;

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const invalid = new ApiError(400, "অনুরোধটি সঠিক নয়।");
  if (!request.headers.get("content-type")?.includes("application/json")) throw invalid;
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) throw invalid;
  try {
    const text = await request.text();
    const body = text.length <= MAX_BODY ? JSON.parse(text) : null;
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {
    // falls through to the error below
  }
  throw invalid;
}

export function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip");
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
