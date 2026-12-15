"use client";

import { useState } from "react";
import type { AdminOverview } from "@/types/admin";
import { clock, concern, duration, ranked, REASON_LABEL, resultPost, resultsCsv } from "@/utils/admin";
import { cn } from "@/utils/cn";
import { ReleaseResults } from "./ReleaseResults";
import { ResultSheet } from "./ResultSheet";
import { SubmissionDetail } from "./SubmissionDetail";
import { ConcernLabel, smallButton, StatusLabel, td, th } from "./ui";

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function Submissions({ data }: { data: AdminOverview }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [post, setPost] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [copied, setCopied] = useState(false);

  const rows = ranked(data.submissions);
  const done = rows.filter((s) => s.submittedAt);
  const open = rows.find((s) => s.id === openId);
  const toReview = done.filter((s) => s.reviewStatus === "pending").length;
  const average = done.length ? (done.reduce((sum, s) => sum + s.finalScore, 0) / done.length).toFixed(1) : "–";

  const stats = [
    ["Registered", `${data.participants.length} of ${data.settings.seatLimit}`],
    ["Taking it now", rows.length - done.length],
    ["Submitted", done.length],
    ["To review", toReview],
    ["Average marks", average],
  ];

  const copyPost = async () => {
    const text = resultPost(data);
    setPost(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false); // the text is on screen to copy by hand
    }
  };

  return (
    <>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 sm:flex sm:flex-wrap sm:gap-x-14">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-ink-2">{label}</dt>
            <dd className="text-[28px] font-semibold leading-tight tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <ReleaseResults releasedAt={data.resultsReleasedAt} submitted={done.length} toReview={toReview} active={rows.length - done.length} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Submissions</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallButton} disabled={!done.some((s) => s.rank)} onClick={() => setSheet(true)}>
            Result sheet image
          </button>
          <button type="button" className={smallButton} disabled={!done.length} onClick={copyPost}>
            {copied ? "Copied" : "Copy result post"}
          </button>
          <button
            type="button" className={smallButton} disabled={!rows.length}
            onClick={() => download("victory-day-quiz-results.csv", resultsCsv(data))}
          >
            Download CSV
          </button>
        </div>
      </div>

      {post !== null && (
        <div className="mt-4 rounded-xl border border-line bg-sheet p-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-ink-2">
              Bangla post for Facebook, without phone numbers
              {toReview > 0 && `. ${toReview} still to review`}
            </p>
            <button type="button" className="rounded px-2 py-1 text-ink-2 hover:text-ink" onClick={() => setPost(null)}>
              Close
            </button>
          </div>
          <textarea readOnly value={post} rows={10} lang="bn" aria-label="Result post" className="mt-2 w-full resize-y rounded-lg bg-[#f6f7f6] p-3" />
        </div>
      )}

      {!rows.length ? (
        <p className="mt-4 rounded-xl border border-line bg-sheet px-5 py-12 text-center text-ink-2">
          No one has started yet. Submissions appear here by themselves once the exam opens.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-sheet">
          <table className="w-full min-w-[940px] border-collapse tabular-nums">
            <thead className="border-b border-line">
              <tr>
                <th className={cn(th, "w-16 text-right")}>Rank</th>
                <th className={th}>Participant</th>
                <th className={cn(th, "text-right")}>Marks</th>
                <th className={cn(th, "text-right")}>Time</th>
                <th className={th}>Finished</th>
                <th className={cn(th, "text-right")}>Left page</th>
                <th className={th}>Activity</th>
                <th className={th}>Review</th>
                <th className={th}><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-0 hover:bg-ink/[0.03]">
                  <td className={cn(td, "text-right text-lg font-semibold")}>{s.rank ?? "–"}</td>
                  <td className={td}>
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-ink-2">{s.phone}</div>
                  </td>
                  <td className={cn(td, "text-right")}>
                    <span className="text-lg font-semibold">{s.finalScore}</span>
                    <span className="text-ink-2"> / {data.total}</span>
                    {s.manualScore !== null && s.manualScore !== s.autoScore && (
                      <div className="text-ink-2">auto {s.autoScore}</div>
                    )}
                  </td>
                  <td className={cn(td, "whitespace-nowrap text-right")}>{s.timeTakenSec === null ? "–" : duration(s.timeTakenSec)}</td>
                  <td className={cn(td, "whitespace-nowrap")}>
                    {s.submittedAt && s.reason ? (
                      <>
                        <div>{REASON_LABEL[s.reason]}</div>
                        <div className="text-ink-2">{clock(s.submittedAt)}</div>
                      </>
                    ) : (
                      <>
                        <div className="font-medium text-flag">Taking it now</div>
                        <div className="text-ink-2">{s.answered} answered, until {clock(s.deadlineAt)}</div>
                      </>
                    )}
                  </td>
                  <td className={cn(td, "whitespace-nowrap text-right")}>
                    {s.exits ? (
                      <>
                        <div>{s.exits}×</div>
                        <div className="text-ink-2">{duration(s.awayMs / 1000)}</div>
                      </>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td className={td}><ConcernLabel level={concern(s)} /></td>
                  <td className={td}><StatusLabel status={s.reviewStatus} /></td>
                  <td className={cn(td, "text-right")}>
                    <button type="button" className={smallButton} aria-label={`Open ${s.name}`} onClick={() => setOpenId(s.id)}>
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sheet && <ResultSheet data={data} toReview={toReview} onClose={() => setSheet(false)} />}
      {open && <SubmissionDetail key={open.id} submission={open} total={data.total} onClose={() => setOpenId(null)} />}
    </>
  );
}
