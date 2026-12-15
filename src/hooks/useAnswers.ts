import { useCallback, useEffect, useRef, useState } from "react";
import { errorStatus } from "@/services/http";
import { quizService } from "@/services/quizService";
import type { ActiveAttempt, AnswerInput } from "@/types/quiz";

/** Answers the server does not have yet, kept on the phone so a reload on a slow connection loses nothing. */
export function unsavedStore(attempt: ActiveAttempt) {
  const key = `on-unsaved:${attempt.deadlineAt}`;
  return {
    read(): Record<number, number> {
      try {
        return JSON.parse(localStorage.getItem(key) ?? "{}");
      } catch {
        return {};
      }
    },
    write(unsaved: Record<number, number>) {
      try {
        if (Object.keys(unsaved).length) localStorage.setItem(key, JSON.stringify(unsaved));
        else localStorage.removeItem(key);
      } catch {
        // storage is full or blocked; the answers are still in memory
      }
    },
  };
}

/** Holds the answers, counts time per question (`currentId` is null while none is open), and saves every change to the server in order. */
export function useAnswers(attempt: ActiveAttempt, currentId: number | null, onClosed: () => void) {
  const [store] = useState(() => unsavedStore(attempt));
  const [unsaved] = useState(store.read);
  const [answers, setAnswers] = useState<Record<number, number>>({ ...attempt.answers, ...unsaved });
  const [offline, setOffline] = useState(false);

  const answersRef = useRef(answers);
  const times = useRef<Record<number, number>>({ ...attempt.times });
  const pending = useRef(new Set(Object.keys(unsaved).map(Number)));
  const saving = useRef(false);
  const sending = useRef<number | undefined>(undefined);
  const closed = useRef(onClosed);
  useEffect(() => {
    closed.current = onClosed;
  });

  useEffect(() => {
    if (currentId === null) return;
    let last = Date.now();
    const count = () => {
      const now = Date.now();
      if (!document.hidden) times.current[currentId] = (times.current[currentId] ?? 0) + now - last;
      last = now;
    };
    const timer = setInterval(count, 1000);
    return () => {
      clearInterval(timer);
      count();
    };
  }, [currentId]);

  const remember = useCallback(
    (sending?: number) => {
      const ids = new Set(pending.current);
      if (sending !== undefined) ids.add(sending);
      store.write(Object.fromEntries([...ids].map((id) => [id, answersRef.current[id]])));
    },
    [store],
  );

  const toInput = useCallback(
    (questionId: number): AnswerInput => ({
      questionId,
      choice: answersRef.current[questionId],
      timeMs: Math.round(times.current[questionId] ?? 0),
    }),
    [],
  );

  const flush = useCallback(async () => {
    if (saving.current) return;
    saving.current = true;
    try {
      while (pending.current.size) {
        const [questionId] = pending.current;
        pending.current.delete(questionId);
        sending.current = questionId;
        try {
          await quizService.answer(toInput(questionId));
          remember();
          setOffline(false);
        } catch (error) {
          const status = errorStatus(error);
          if (status === 409 || status === 401) {
            store.write({});
            closed.current();
            return;
          }
          pending.current.add(questionId);
          setOffline(true);
          return; // the interval below tries again
        }
      }
    } finally {
      saving.current = false;
      sending.current = undefined;
    }
  }, [toInput, remember, store]);

  useEffect(() => {
    const timer = setInterval(() => pending.current.size && void flush(), 3000);
    return () => clearInterval(timer);
  }, [flush]);

  const choose = useCallback(
    (questionId: number, choice: number) => {
      answersRef.current = { ...answersRef.current, [questionId]: choice };
      setAnswers(answersRef.current);
      pending.current.add(questionId);
      remember(sending.current);
      void flush();
    },
    [flush, remember],
  );

  const collect = useCallback(() => Object.keys(answersRef.current).map((id) => toInput(Number(id))), [toInput]);

  return { answers, choose, collect, offline };
}
