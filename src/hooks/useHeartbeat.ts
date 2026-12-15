import { useEffect, useRef } from "react";
import { errorStatus } from "@/services/http";
import { quizService } from "@/services/quizService";

const EVERY_MS = 10_000;

/** Tells the server the exam page is still open, and notices when the exam was ended elsewhere. */
export function useHeartbeat(onClosed: () => void) {
  const closed = useRef(onClosed);
  useEffect(() => {
    closed.current = onClosed;
  });

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        if ((await quizService.ping()).submitted) closed.current();
      } catch (error) {
        if (errorStatus(error) === 401) closed.current();
      }
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, []);
}
