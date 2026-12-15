import { useEffect, useState } from "react";

/** Current server time in ms, ticking. Null until mounted so server and client markup match. */
export function useNow(clockOffset = 0, intervalMs = 500) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now() + clockOffset);
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [clockOffset, intervalMs]);
  return now;
}
