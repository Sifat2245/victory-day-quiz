import type { Enforcement, EventType, QuizSettings, ReviewStatus, SubmitReason } from "./quiz";

export interface AdminParticipant {
  id: string;
  name: string;
  phone: string;
  email: string;
  ip: string | null;
  createdAt: string;
  entryCode: string;
  /** names of others registered from the same browser */
  sameDeviceAs: string | null;
  attemptId: string | null;
  state: "registered" | "active" | "submitted";
}

export interface AdminSubmission {
  id: string;
  name: string;
  phone: string;
  email: string;
  startedAt: string;
  deadlineAt: string;
  submittedAt: string | null;
  reason: SubmitReason | null;
  /** correct answers so far; final once submitted */
  autoScore: number;
  manualScore: number | null;
  finalScore: number;
  answered: number;
  timeTakenSec: number | null;
  reviewStatus: ReviewStatus;
  note: string;
  exits: number;
  awayMs: number;
  otherFlags: number;
  /** correct answers on questions during which the participant left the page */
  correctAfterLeaving: number;
  sameDeviceAs: string | null;
  /** time the exam page stopped reporting without a known reason */
  silentMs: number;
}

export interface AdminOverview {
  serverNow: string;
  total: number;
  joinCode: string | null;
  /** when participants were allowed to see their marks */
  resultsReleasedAt: string | null;
  settings: QuizSettings;
  participants: AdminParticipant[];
  submissions: AdminSubmission[];
}

export interface AdminAnswer {
  questionId: number;
  text: string;
  options: string[];
  correct: number;
  choice: number | null;
  timeMs: number;
  changes: number;
  explanation: string;
}

export interface AdminEvent {
  id: string;
  type: EventType;
  questionId: number | null;
  durationMs: number | null;
  detail: string | null;
  createdAt: string;
}

export interface AdminSubmissionDetail {
  answers: AdminAnswer[];
  events: AdminEvent[];
}

export interface ReviewInput {
  manualScore: number | null;
  reviewStatus: ReviewStatus;
  note: string;
}

export interface SettingsInput {
  opensAt: string;
  /** stop new registrations and starts */
  closed: boolean;
  durationSec: number;
  seatLimit: number;
  maxExits: number;
  enforcement: Enforcement;
  joinCode: string;
}
