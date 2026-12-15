"use client";

import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { useResetAttempt, useReview, useSubmission } from "@/hooks/api/useAdmin";
import { errorMessage } from "@/services/http";
import type { AdminAnswer, AdminEvent, AdminSubmission } from "@/types/admin";
import type { ReviewStatus } from "@/types/quiz";
import { clock, duration, EVENT_LABEL, REASON_LABEL } from "@/utils/admin";
import { cn } from "@/utils/cn";
import { smallButton } from "./ui";

const STATUSES: [ReviewStatus, string][] = [
  ["pending", "To review"],
  ["approved", "Approved"],
  ["disqualified", "Disqualified"],
];
const LETTERS = ["ক", "খ", "গ", "ঘ"];

interface Props {
  submission: AdminSubmission;
  total: number;
  onClose: () => void;
}

export function SubmissionDetail({ submission: s, total, onClose }: Props) {
  const { data, isError } = useSubmission(s.id, !s.submittedAt);

  return (
    <Modal
      label={`Submission by ${s.name}`} onClose={onClose}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[720px] overflow-y-auto rounded-none sm:rounded-l-2xl"
    >
      <div lang="en" className="text-[15px] leading-normal">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">{s.name}</h2>
            <p className="text-ink-2">{s.phone}</p>
            <p className="break-all text-ink-2">{s.email}</p>
          </div>
          <button type="button" className={smallButton} onClick={onClose}>Close</button>
        </div>

        <p className="mt-4 tabular-nums">
          {s.submittedAt && s.reason
            ? `${s.autoScore} of ${total} correct, ${s.answered} answered, ${duration(s.timeTakenSec ?? 0)}. ${REASON_LABEL[s.reason]} at ${clock(s.submittedAt, true)}.`
            : `Taking it now. ${s.answered} answered so far, ends at ${clock(s.deadlineAt, true)}.`}
        </p>

        {s.sameDeviceAs && <p className="mt-2 font-medium text-sun-deep">Registered from the same device as {s.sameDeviceAs}.</p>}

        {s.submittedAt && <ReviewForm submission={s} total={total} onDone={onClose} />}

        {!data ? (
          <p className="mt-8 text-ink-2">{isError ? "Can’t load the answers. Close this and try again." : "Loading answers…"}</p>
        ) : (
          <>
            <ActivityLog events={data.events} answers={data.answers} />
            <Answers answers={data.answers} events={data.events} />
          </>
        )}
      </div>
    </Modal>
  );
}

function ReviewForm({ submission: s, total, onDone }: { submission: AdminSubmission; total: number; onDone: () => void }) {
  const [marks, setMarks] = useState(String(s.finalScore));
  const [status, setStatus] = useState<ReviewStatus>(s.reviewStatus);
  const [note, setNote] = useState(s.note);
  const [resetting, setResetting] = useState(false);
  const review = useReview(s.id);
  const reset = useResetAttempt();

  const value = Number(marks);
  const valid = marks.trim() !== "" && Number.isInteger(value) && value >= 0 && value <= total;
  const save = () =>
    review.mutate({ manualScore: value === s.autoScore ? null : value, reviewStatus: status, note }, { onSuccess: onDone });

  return (
    <section className="mt-6 rounded-xl border border-line bg-[#f6f7f6] p-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <label>
          <span className="block font-medium">Marks</span>
          <span className="mt-1 flex items-center gap-2">
            <input
              type="number" min={0} max={total} value={marks} onChange={(event) => setMarks(event.target.value)}
              aria-invalid={!valid}
              className="h-10 w-20 rounded-lg border border-ink/25 bg-sheet px-3 text-lg font-semibold tabular-nums"
            />
            <span className="text-ink-2">of {total}, auto {s.autoScore}</span>
          </span>
        </label>
        <fieldset>
          <legend className="font-medium">Decision</legend>
          <div className="mt-1 flex rounded-lg border border-ink/25 bg-sheet p-0.5">
            {STATUSES.map(([key, label]) => (
              <label
                key={key}
                className={cn(
                  "flex h-[34px] items-center rounded-md px-3 transition-colors duration-150 has-focus-visible:outline-2",
                  status === key ? (key === "disqualified" ? "bg-sun-deep text-white" : "bg-flag text-white") : "hover:bg-ink/5",
                )}
              >
                <input type="radio" name="status" className="sr-only" checked={status === key} onChange={() => setStatus(key)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <label className="mt-4 block">
        <span className="font-medium">Private note</span>
        <textarea
          rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)}
          className="mt-1 w-full rounded-lg border border-ink/25 bg-sheet px-3 py-2"
        />
      </label>
      {(review.isError || reset.isError) && (
        <p role="alert" className="mt-2 text-sun-deep">{errorMessage(review.error ?? reset.error, "Could not save. Try again.")}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button" onClick={save} disabled={!valid || review.isPending}
          className="min-h-10 rounded-lg bg-flag px-5 font-semibold text-white hover:bg-flag-deep disabled:opacity-45"
        >
          {review.isPending ? "Saving…" : "Save review"}
        </button>
        {resetting ? (
          <span className="flex flex-wrap items-center gap-2">
            Delete these answers so they can retake it?
            <button
              type="button" className={cn(smallButton, "border-sun-deep text-sun-deep")} disabled={reset.isPending}
              onClick={() => reset.mutate(s.id, { onSuccess: onDone })}
            >
              Delete answers
            </button>
            <button type="button" className={smallButton} onClick={() => setResetting(false)}>Keep</button>
          </span>
        ) : (
          <button type="button" className="text-ink-2 underline underline-offset-4 hover:text-ink" onClick={() => setResetting(true)}>
            Allow a retake
          </button>
        )}
      </div>
    </section>
  );
}

function ActivityLog({ events, answers }: { events: AdminEvent[]; answers: AdminAnswer[] }) {
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  return (
    <section className="mt-8">
      <h3 className="text-lg font-semibold">Activity during the exam</h3>
      {!events.length ? (
        <p className="mt-1 text-ink-2">Never left the page, no copy or screenshot attempts.</p>
      ) : (
        <ol className="mt-2 border-t border-line tabular-nums">
          {events.map((event) => {
            const at = event.questionId ? byId.get(event.questionId) : undefined;
            const right = at && at.choice === at.correct;
            return (
              <li key={event.id} className="grid grid-cols-[72px_1fr] gap-3 border-b border-line py-2">
                <span className="text-ink-2">{clock(event.createdAt, true)}</span>
                <span>
                  <span className={cn(event.type === "leave" && "font-semibold text-sun-deep")}>{EVENT_LABEL[event.type]}</span>
                  {event.type === "leave" && (event.durationMs === null ? ", did not return" : ` for ${duration(event.durationMs / 1000)}`)}
                  {event.type === "gap" && event.durationMs !== null && ` for ${duration(event.durationMs / 1000)}`}
                  {at && (
                    <span className="text-ink-2">
                      {" "}on question {at.questionId}
                      {event.type === "leave" && at.choice !== null && (right ? ", answered correctly" : ", answered wrong")}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Answers({ answers, events }: { answers: AdminAnswer[]; events: AdminEvent[] }) {
  const left = new Set(events.filter((e) => e.type === "leave").map((e) => e.questionId));
  return (
    <section className="mt-8">
      <h3 className="text-lg font-semibold">Answers</h3>
      <p className="text-ink-2">In your original question order. Each participant saw them shuffled.</p>
      <ol className="mt-2 border-t border-line">
        {answers.map((a) => {
          const right = a.choice === a.correct;
          return (
            <li key={a.questionId} className="grid grid-cols-[32px_1fr] gap-x-2 border-b border-line py-4">
              <span className="font-semibold tabular-nums">{a.questionId}</span>
              <div>
                <p lang="bn" className="font-medium">{a.text}</p>
                <p lang="bn" className={cn("mt-1.5", a.choice === null ? "text-ink-2" : right ? "text-flag" : "text-sun-deep")}>
                  {a.choice === null ? (
                    <span lang="en">No answer</span>
                  ) : (
                    <>
                      <span lang="en">{right ? "Correct" : "Wrong"}:</span> {LETTERS[a.choice]}) {a.options[a.choice]}
                    </>
                  )}
                </p>
                {!right && (
                  <p lang="bn" className="text-ink-2">
                    <span lang="en">Answer:</span> {LETTERS[a.correct]}) {a.options[a.correct]}
                  </p>
                )}
                {a.choice !== null && (
                  <p className="mt-1 text-sm tabular-nums text-ink-2">
                    {duration(a.timeMs / 1000)} on this question
                    {a.changes > 0 && `, changed ${a.changes}×`}
                    {left.has(a.questionId) && <span className="font-semibold text-sun-deep">, left the page here</span>}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
