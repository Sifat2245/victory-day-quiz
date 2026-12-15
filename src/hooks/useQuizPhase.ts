import { useQuizState } from "./api/useQuiz";
import { useNow } from "./useNow";

export type Phase = "loading" | "before" | "open" | "closed";

/** `secondsLeft` counts down to the start and is 0 from then on. */
export function useQuizPhase() {
  const { data } = useQuizState();
  const now = useNow(data?.clockOffset);
  if (!data || now === null) return { phase: "loading" as Phase, secondsLeft: 0, data };
  const opens = new Date(data.settings.opensAt).getTime();
  const { closesAt } = data.settings;
  if (now < opens) return { phase: "before" as Phase, secondsLeft: (opens - now) / 1000, data };
  const closed = closesAt !== null && now >= new Date(closesAt).getTime();
  return { phase: (closed ? "closed" : "open") as Phase, secondsLeft: 0, data };
}
