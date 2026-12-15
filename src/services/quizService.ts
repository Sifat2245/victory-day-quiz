import type { AnswerInput, EventInput, EventResult, QuizState } from "@/types/quiz";
import { http } from "./http";

/** `clockOffset` is server time minus device time, so a wrong phone clock cannot change the countdown. */
export type SyncedQuizState = QuizState & { clockOffset: number };

async function synced(request: () => Promise<{ data: QuizState }>): Promise<SyncedQuizState> {
  const sent = Date.now();
  const { data } = await request();
  const received = Date.now();
  return { ...data, clockOffset: new Date(data.serverNow).getTime() - (sent + received) / 2 };
}

export const quizService = {
  state: () => synced(() => http.get<QuizState>("/quiz/state")),
  register: (body: { name: string; phone: string; email: string; joinCode: string }) => http.post("/quiz/register", body),
  enter: (body: { phone: string; code: string }) => http.post("/quiz/enter", body),
  ping: () => http.post<{ submitted: boolean }>("/quiz/ping", {}).then((r) => r.data),
  start: () => synced(() => http.post<QuizState>("/quiz/start")),
  answer: (body: AnswerInput) => http.post("/quiz/answer", body),
  submit: (answers: AnswerInput[]) => synced(() => http.post<QuizState>("/quiz/submit", { answers })),
  event: (body: EventInput) => http.post<EventResult>("/quiz/event", body).then((r) => r.data),
  /** Delivered even while the page is being hidden or closed. */
  eventBeacon: (body: EventInput) =>
    navigator.sendBeacon("/api/quiz/event", new Blob([JSON.stringify(body)], { type: "application/json" })),
};
