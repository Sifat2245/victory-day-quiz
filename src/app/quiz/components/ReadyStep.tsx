"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { TOTAL_QUESTIONS } from "@/config/event";
import { useStart } from "@/hooks/api/useQuiz";
import { useQuizPhase } from "@/hooks/useQuizPhase";
import { errorMessage } from "@/services/http";
import { bn, bnTime } from "@/utils/bn";
import { cn } from "@/utils/cn";
import type { QuizState } from "@/types/quiz";
import { StepShell } from "./StepShell";
import { WaitingDial } from "./WaitingDial";

export function ReadyStep({ participant }: { participant: NonNullable<QuizState["participant"]> }) {
  const { data, phase, secondsLeft } = useQuizPhase();
  const start = useStart();
  const [agreed, setAgreed] = useState(false);
  if (!data) return null;

  const { settings } = data;
  const minutes = bn(Math.round(settings.durationSec / 60));
  const rules = [
    `${bn(TOTAL_QUESTIONS)}টি প্রশ্ন, সময় ${minutes} মিনিট। “শুরু করুন” চাপলেই সময় চলতে থাকবে, থামানো যাবে না।`,
    "Google, AI বা অন্য কারও সাহায্য নেওয়া যাবে না।",
    "অন্য ট্যাব বা অ্যাপে যাওয়া, স্ক্রিন ভাগ করা, কপি ও স্ক্রিনশটের চেষ্টা সময়সহ রেকর্ড হবে।",
    settings.enforcement === "submit"
      ? `পাতা ছেড়ে গেলে সতর্ক করা হবে। ${bn(settings.maxExits)} বার হলে পরীক্ষা তখনই জমা হয়ে যাবে।`
      : "রেকর্ড দেখে আয়োজকরা ফলাফল বাতিল করতে পারেন।",
    "ফোনের নোটিফিকেশন বন্ধ করুন। সময় শেষ হলে পরীক্ষা নিজে থেকে জমা হবে।",
  ];

  return (
    <StepShell>
      <p className="text-lg text-ink-2">{participant.name}, আপনার আসন নিশ্চিত</p>
      <h1 className="mt-1 text-[34px]">
        {phase === "open" ? "পরীক্ষা শুরু করতে পারেন" : phase === "closed" ? "পরীক্ষা বন্ধ হয়েছে" : "পরীক্ষা শুরু হতে বাকি"}
      </h1>

      {phase === "before" && (
        <WaitingDial secondsLeft={secondsLeft} />
      )}
      {phase === "before" && (
        <p className="mt-6 text-ink-2">
          {bnTime(settings.opensAt)} বাজলে এই পাতাতেই বোতামটি চালু হবে। পাতাটি বন্ধ করলেও পরে ফিরে আসতে পারবেন।
        </p>
      )}
      {phase !== "closed" && (
        <div className="mt-6 rounded-xl border border-line bg-sheet p-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">আপনার প্রবেশ কোড</span>
            <span className="select-all text-[28px] font-semibold leading-tight tracking-[0.08em] text-flag">{participant.entryCode}</span>
          </div>
          <p className="mt-2 text-ink-2">
            লিখে রাখুন। অন্য ফোন বা ব্রাউজার থেকে ঢুকতে এটি লাগবে। কাউকে দেবেন না, কোড পেলে সে আপনার পরীক্ষায় ঢুকতে পারবে।
          </p>
        </div>
      )}
      {phase === "open" && (
        <p className="mt-2 text-lg text-ink-2">
          প্রস্তুত হয়ে শুরু করুন। শুরু করলে পুরো {minutes} মিনিট পাবেন।
        </p>
      )}
      {phase === "closed" ? (
        <p className="mt-2 text-lg text-ink-2">
          আয়োজকরা পরীক্ষা বন্ধ করেছেন। কোনো সমস্যা হয়ে থাকলে গ্রুপে আয়োজকদের জানান।
        </p>
      ) : (
        <>
          <h2 className="mt-10 text-xl font-semibold">শুরুর আগে পড়ে নিন</h2>
          <ul className="mt-3 border-t border-line">
            {rules.map((rule) => (
              <li key={rule} className="border-b border-line py-3.5">
                {rule}
              </li>
            ))}
          </ul>

          <label className="mt-6 flex items-start gap-3 text-lg">
            <input
              type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)}
              className="mt-1.5 size-5 shrink-0 accent-flag"
            />
            <span>আমি নিয়মগুলো মেনে নিজের জানা থেকে উত্তর দেব।</span>
          </label>

          {start.isError && (
            <p role="alert" className="mt-5 rounded-[10px] bg-sun-deep/10 px-4 py-3 text-sun-deep">
              {errorMessage(start.error)}
            </p>
          )}

          <Button
            className={cn("mt-6 w-full", phase === "open" && agreed && !start.isPending && "beckon")}
            disabled={phase !== "open" || !agreed || start.isPending} onClick={() => start.mutate()}>
            {start.isPending ? "প্রশ্ন আসছে…" : phase === "open" ? "শুরু করুন" : `${bnTime(settings.opensAt)} বাজলে চালু হবে`}
          </Button>
        </>
      )}
    </StepShell>
  );
}
