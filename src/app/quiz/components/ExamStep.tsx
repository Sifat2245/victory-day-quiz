"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { OptionList } from "@/components/shared/OptionList";
import { WeaveProgress } from "@/components/shared/WeaveProgress";
import { useSubmit } from "@/hooks/api/useQuiz";
import { unsavedStore, useAnswers } from "@/hooks/useAnswers";
import { useExamGuard } from "@/hooks/useExamGuard";
import { useHeartbeat } from "@/hooks/useHeartbeat";
import { useNow } from "@/hooks/useNow";
import type { SyncedQuizState } from "@/services/quizService";
import type { ActiveAttempt } from "@/types/quiz";
import { bn } from "@/utils/bn";
import { ExamHeader } from "./ExamHeader";
import { LeaveWarning } from "./LeaveWarning";
import { ReviewAnswers } from "./ReviewAnswers";
import { SubmitDialog } from "./SubmitDialog";
import { Watermark } from "./Watermark";

interface Props {
  state: SyncedQuizState;
  attempt: ActiveAttempt;
  /** The attempt ended on the server; load the result. */
  onClosed: () => void;
}

export function ExamStep({ state, attempt, onClosed }: Props) {
  const { questions } = attempt;
  // One step past the last question is the review page.
  const [index, setIndex] = useState(() => {
    const known = { ...attempt.answers, ...unsavedStore(attempt).read() };
    const firstOpen = questions.findIndex((q) => known[q.id] === undefined);
    return firstOpen === -1 ? questions.length : firstOpen;
  });
  const [confirming, setConfirming] = useState(false);
  const [exits, setExits] = useState(attempt.exitCount);
  const [warning, setWarning] = useState<{ count: number; awayMs: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const question = questions.at(index);
  const reviewing = !question;
  const last = index === questions.length - 1;
  const { answers, choose, collect, offline } = useAnswers(attempt, question?.id ?? null, onClosed);
  const { mutate: submit, isPending: submitting, isError: submitFailed } = useSubmit();

  const now = useNow(state.clockOffset, 250);
  const remaining = now === null ? null : (new Date(attempt.deadlineAt).getTime() - now) / 1000;
  const timeUp = remaining !== null && remaining <= 0;

  const submitted = useRef(false);
  useEffect(() => {
    if (!timeUp || submitted.current) return;
    submitted.current = true;
    submit(collect());
  }, [timeUp, submit, collect]);

  const currentId = useRef(question?.id);
  useEffect(() => {
    currentId.current = question?.id;
  }, [question?.id]);

  useExamGuard({
    getQuestionId: useCallback(() => currentId.current, []),
    onReturn: (result, awayMs) => {
      setExits(result.exitCount);
      if (result.submitted) onClosed();
      else setWarning({ count: result.exitCount, awayMs });
    },
  });

  useHeartbeat(onClosed);

  const go = (next: number) => {
    setIndex(next);
    window.scrollTo({ top: 0 });
    // after the new heading is on the page
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const answered = Object.keys(answers).length;
  const unanswered = questions.length - answered;

  return (
    <div className="flex min-h-svh select-none flex-col [-webkit-touch-callout:none]">
      <ExamHeader
        remaining={remaining} total={state.settings.durationSec}
        exits={exits} maxExits={state.settings.maxExits} enforcement={state.settings.enforcement} offline={offline}
      />

      <main className="relative mx-auto w-full max-w-[760px] flex-1 px-5 pb-32 pt-5 sm:pt-8">
        <Watermark text={`${state.participant?.name ?? ""} ${state.participant?.phone ?? ""}`} />

        {!question ? (
          <>
            <h1 ref={heading} tabIndex={-1} className="text-[28px] outline-none sm:text-[34px]">
              জমার আগে উত্তরগুলো দেখে নিন
            </h1>
            <p className="mt-2 text-lg text-ink-2">
              {bn(answered)}টি প্রশ্নের উত্তর দিয়েছেন
              {unanswered > 0 && <span className="font-semibold text-sun-deep">, {bn(unanswered)}টি বাকি</span>}। বদলাতে চাইলে প্রশ্নটিতে চাপুন।
            </p>
            <ReviewAnswers questions={questions} answers={answers} onOpen={go} />
          </>
        ) : (
          <>
            <WeaveProgress
              total={questions.length} current={index} onSelect={go}
              filled={(i) => answers[questions[i].id] !== undefined}
            />
            <p className="mt-6 text-ink-2">
              প্রশ্ন {bn(index + 1)} / {bn(questions.length)}
            </p>
            <h1 ref={heading} tabIndex={-1} className="mt-1 text-2xl leading-[1.45] outline-none sm:text-[28px]">
              {question.text}
            </h1>
            <div className="mt-6" key={question.id}>
              <OptionList
                name={`q${question.id}`} options={question.options}
                value={answers[question.id] ?? null} onChange={(choice) => choose(question.id, choice)}
              />
            </div>
          </>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-3 px-5 py-3">
          <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>
            আগের
          </Button>
          {!last && !reviewing && (
            <button
              type="button" onClick={() => go(questions.length)}
              className="min-h-12 rounded-[10px] px-3 font-semibold text-flag underline underline-offset-4 hover:bg-flag/5"
            >
              সব উত্তর দেখুন
            </button>
          )}
          {reviewing ? (
            <Button variant="danger" onClick={() => setConfirming(true)}>
              জমা দিন
            </Button>
          ) : (
            <Button onClick={() => go(index + 1)}>{last ? "উত্তর দেখে নিন" : "পরের"}</Button>
          )}
        </div>
      </footer>

      {(confirming || timeUp) && (
        <SubmitDialog
          timeUp={timeUp} unanswered={unanswered} submitting={submitting} failed={submitFailed}
          onCancel={() => setConfirming(false)} onSubmit={() => submit(collect())}
        />
      )}
      {warning && !timeUp && (
        <LeaveWarning
          count={warning.count} awayMs={warning.awayMs}
          max={state.settings.maxExits} enforcement={state.settings.enforcement} onClose={() => setWarning(null)}
        />
      )}
    </div>
  );
}
