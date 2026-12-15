import "server-only";
import { query } from "./db";

/** `answer` is the index of the correct option (0 = ক, 1 = খ, 2 = গ, 3 = ঘ). Never send this type to the browser. */
export interface Question {
  id: number;
  text: string;
  options: string[];
  answer: number;
  explanation: string;
}

const CACHE_MS = 60_000;
let cache: { at: number; questions: Promise<Question[]> } | null = null;

export function getQuestions(): Promise<Question[]> {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const questions = query<Question & Record<string, unknown>>(
      "select id, text, options, answer, explanation from questions order by id",
    ).then((rows) => {
      if (!rows.length) throw new Error("questions table is empty, run npm run db:setup");
      return rows as Question[];
    });
    const entry = { at: Date.now(), questions };
    cache = entry;
    questions.catch(() => {
      if (cache === entry) cache = null;
    });
  }
  return cache.questions;
}
