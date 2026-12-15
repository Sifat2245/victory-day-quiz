import type { QuizSettings } from "@/types/quiz";

export const TOTAL_QUESTIONS = 25;

/** Shown until the live settings arrive from the database. Change the real values in the admin panel. */
export const DEFAULT_SETTINGS: QuizSettings = {
  opensAt: "2026-12-16T06:00:00.000Z",
  closesAt: null,
  durationSec: 900,
  seatLimit: 20,
  maxExits: 3,
  enforcement: "submit",
};
