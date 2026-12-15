import Link from "next/link";
import { buttonClass } from "@/components/common/Button";
import type { QuizState, SubmitReason, SubmittedAttempt } from "@/types/quiz";
import { bn, bnDate, bnDuration, bnTime } from "@/utils/bn";
import { PosterCard } from "./PosterCard";
import { StepShell } from "./StepShell";

const REASON: Record<SubmitReason, string> = {
  manual: "আপনি নিজে জমা দিয়েছেন",
  timeout: "সময় শেষে নিজে থেকে জমা হয়েছে",
  exits: "পাতা ছাড়ার সীমা পার হওয়ায় জমা হয়েছে",
};

interface Props {
  attempt: SubmittedAttempt;
  participant: NonNullable<QuizState["participant"]>;
}

/** After the exam: a poster straight away, and the marks once an admin releases them. */
export function ResultStep({ attempt, participant }: Props) {
  const { result, total, answered } = attempt;
  const rows = [
    ["উত্তর দিয়েছেন", `${bn(answered)} / ${bn(total)}`],
    ["সময় লেগেছে", bnDuration(attempt.timeTakenSec)],
    ["জমা", `${bnDate(attempt.submittedAt)}, ${bnTime(attempt.submittedAt)}`],
    ["জমার ধরন", REASON[attempt.reason]],
  ];
  if (!result) rows.push(["প্রবেশ কোড", participant.entryCode]);

  return (
    <StepShell>
      {!result ? (
        <>
          <p className="text-lg text-ink-2">{participant.name}, অংশ নেওয়ার জন্য ধন্যবাদ</p>
          <h1 className="mt-1 text-[34px]">আপনার পরীক্ষা জমা হয়েছে</h1>
          <p className="mt-3 text-lg text-ink-2">
            আয়োজকরা সব খাতা দেখে ফলাফল প্রকাশ করলে এই পাতাতেই আপনার নম্বর দেখতে পাবেন। ততক্ষণ প্রশ্ন বা উত্তর কারও সঙ্গে শেয়ার করবেন না।
          </p>
        </>
      ) : result.disqualified ? (
        <>
          <p className="text-lg text-ink-2">{participant.name}</p>
          <h1 className="mt-1 text-[34px]">আপনার ফলাফল বাতিল হয়েছে</h1>
          <p className="mt-3 text-lg text-ink-2">পরীক্ষার নিয়ম না মানায় আয়োজকরা ফলাফলটি বাতিল করেছেন। কিছু জানার থাকলে তাঁদের সঙ্গে যোগাযোগ করুন।</p>
        </>
      ) : (
        <>
          <p className="text-lg text-ink-2">{participant.name}, ফলাফল প্রকাশ হয়েছে</p>
          <h1 className="mt-1 text-[34px]">আপনার নম্বর</h1>
          <p className="mt-2 flex items-baseline gap-3 tabular-nums">
            <span className="text-[112px] leading-[1.1] text-flag">{bn(result.score)}</span>
            <span className="text-3xl text-ink-2">/ {bn(total)}</span>
          </p>
          <p className="text-xl">মেধাতালিকায় আপনার অবস্থান {bn(result.rank)}</p>
        </>
      )}

      {!result?.disqualified && <PosterCard attempt={attempt} name={participant.name} />}

      <dl className="mt-12 border-t border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-6 border-b border-line py-3">
            <dt className="text-ink-2">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {!result && <p className="mt-3 text-ink-2">অন্য ফোন থেকে ফলাফল দেখতে চাইলে মোবাইল নম্বর ও এই প্রবেশ কোড লাগবে।</p>}

      <Link href="/" className={buttonClass("outline", "mt-8")}>
        প্রথম পাতায় ফিরুন
      </Link>
    </StepShell>
  );
}
