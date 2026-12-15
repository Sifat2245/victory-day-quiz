import "server-only";
import type { Question } from "./questions";

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], seed: number): T[] {
  const next = random(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Each attempt has its own seed, so neighbours see different question and option orders. */
export function questionsFor(questions: Question[], seed: number): Question[] {
  return shuffled(questions, seed);
}

/** Position shown to the participant -> original option index. */
export function optionOrder(seed: number, questionId: number): number[] {
  return shuffled([0, 1, 2, 3], seed ^ Math.imul(questionId, 0x9e3779b1));
}
