import "server-only";
import { query } from "./db";
import { ApiError } from "./http";

/** Counts a try and refuses once there are too many. Kept in the database so it holds across server instances. */
export async function limit(key: string, max: number, windowSec: number, message: string) {
  const [row] = await query<{ count: number }>(
    `insert into rate_limits as r (key, count, reset_at) values ($1, 1, now() + make_interval(secs => $2))
     on conflict (key) do update
        set count = case when r.reset_at < now() then 1 else r.count + 1 end,
            reset_at = case when r.reset_at < now() then excluded.reset_at else r.reset_at end
     returning count`,
    [key, windowSec],
  );
  if (row.count > max) throw new ApiError(429, message);
}

export const clearLimit = (key: string) => query("delete from rate_limits where key = $1", [key]);
