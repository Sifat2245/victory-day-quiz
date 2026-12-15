"use client";

import { Button } from "@/components/common/Button";
import { useQuizState } from "@/hooks/api/useQuiz";
import { ExamStep } from "./ExamStep";
import { ReadyStep } from "./ReadyStep";
import { RegisterStep } from "./RegisterStep";
import { ResultStep } from "./ResultStep";
import { StepShell } from "./StepShell";

/** Register, take the exam, get a poster, and see the marks once they are released. The server decides which step this person is on. */
export function QuizFlow() {
  const { data, isPending, refetch } = useQuizState();

  if (!data) {
    return (
      <StepShell>
        {isPending ? (
          <p className="text-ink-2" role="status">লোড হচ্ছে…</p>
        ) : (
          <>
            <h1 className="text-[28px]">সংযোগ পাওয়া যাচ্ছে না</h1>
            <p className="mt-2 text-ink-2">ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
            <Button className="mt-6" onClick={() => refetch()}>
              আবার চেষ্টা করুন
            </Button>
          </>
        )}
      </StepShell>
    );
  }

  if (data.attempt?.status === "active")
    return <ExamStep key={data.attempt.deadlineAt} state={data} attempt={data.attempt} onClosed={refetch} />;
  if (data.participant && data.attempt?.status === "submitted")
    return <ResultStep attempt={data.attempt} participant={data.participant} />;
  if (data.participant) return <ReadyStep participant={data.participant} />;
  return <RegisterStep />;
}
