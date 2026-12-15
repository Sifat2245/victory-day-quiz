export type SubmitReason = "manual" | "timeout" | "exits";
export type ReviewStatus = "pending" | "approved" | "disqualified";
export type Enforcement = "submit" | "log";

/** `leave` is the only type that counts towards the exit limit. The rest are evidence for the admin. */
export const EVENT_TYPES = ["leave", "reload", "split", "copy", "paste", "contextmenu", "screenshot", "devtools", "print"] as const;
/** Recorded by the server itself: the exam page went silent, or moved to another device. */
export type EventType = (typeof EVENT_TYPES)[number] | "gap" | "device";

export interface QuizSettings {
  opensAt: string;
  /** null while there is no end: people can register and start until the seats are full */
  closesAt: string | null;
  durationSec: number;
  seatLimit: number;
  maxExits: number;
  enforcement: Enforcement;
}

export interface ExamQuestion {
  id: number;
  text: string;
  options: string[];
}

export interface ActiveAttempt {
  status: "active";
  deadlineAt: string;
  exitCount: number;
  questions: ExamQuestion[];
  /** question id -> option position as shown to this participant */
  answers: Record<number, number>;
  times: Record<number, number>;
}

export type Result = { disqualified: true } | { disqualified: false; score: number; rank: number };

export interface SubmittedAttempt {
  status: "submitted";
  /** null until an admin releases the results */
  result: Result | null;
  total: number;
  answered: number;
  timeTakenSec: number;
  submittedAt: string;
  reason: SubmitReason;
}

export interface QuizState {
  serverNow: string;
  settings: QuizSettings;
  seatsTaken: number;
  /** registration asks for the group code */
  needsCode: boolean;
  participant: { name: string; phone: string; entryCode: string } | null;
  attempt: ActiveAttempt | SubmittedAttempt | null;
}

export interface AnswerInput {
  questionId: number;
  choice: number;
  timeMs: number;
}

export interface EventInput {
  id: string;
  type: EventType;
  questionId?: number;
  durationMs?: number;
  detail?: string;
}

export interface EventResult {
  exitCount: number;
  submitted: boolean;
}
