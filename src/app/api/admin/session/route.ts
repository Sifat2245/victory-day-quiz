import { isAdmin, login, logout } from "@/server/admin";
import { clientIp, handle, json, readBody } from "@/server/http";

export const dynamic = "force-dynamic";

export const GET = handle(async () => json({ signedIn: await isAdmin() }));

export const POST = handle(async (request: Request) => {
  const { password } = await readBody(request);
  await login(String(password ?? ""), clientIp(request) ?? "local");
  return json({ signedIn: true });
});

export const DELETE = handle(async () => {
  await logout();
  return json({ signedIn: false });
});
