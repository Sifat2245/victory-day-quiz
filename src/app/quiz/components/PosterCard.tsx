"use client";

import { useCallback, useState } from "react";
import { ShareImage } from "@/components/shared/ShareImage";
import type { SubmittedAttempt } from "@/types/quiz";
import { participantPoster } from "@/utils/images/participantPoster";

const LABELS = {
  drawing: "পোস্টার তৈরি হচ্ছে…",
  failed: "পোস্টার তৈরি করা যায়নি। পাতাটি আবার লোড করুন।",
  download: "ডাউনলোড করুন",
  share: "শেয়ার করুন",
};

export function PosterCard({ attempt, name }: { attempt: SubmittedAttempt; name: string }) {
  const { result, total, answered, timeTakenSec, submittedAt } = attempt;
  const [showMarks, setShowMarks] = useState(true);
  // Plain values, because the page receives a new but equal attempt every time it checks the server.
  const score = result && !result.disqualified && showMarks ? result.score : null;
  const rank = result && !result.disqualified ? result.rank : 0;

  const draw = useCallback(
    () => participantPoster({ name, total, answered, timeTakenSec, submittedAt, marks: score === null ? undefined : { score, rank } }),
    [name, total, answered, timeTakenSec, submittedAt, score, rank],
  );

  return (
    <section className="mt-12">
      <h2 className="text-[28px]">আপনার পোস্টার</h2>
      <p className="mt-1 text-ink-2">ডাউনলোড করে ফেসবুকে শেয়ার করুন। ডাউনলোড না হলে ছবিটি চেপে ধরে সেভ করুন।</p>
      {result && !result.disqualified && (
        <label className="mt-4 flex items-center gap-3">
          <input
            type="checkbox" checked={showMarks} onChange={(event) => setShowMarks(event.target.checked)}
            className="size-5 shrink-0 accent-flag"
          />
          পোস্টারে আমার নম্বর দেখান
        </label>
      )}
      <div className="mt-5">
        <ShareImage
          draw={draw} fileName="bijoy-dibosh-olympiad-2026.jpg" labels={LABELS}
          alt={`${name}, বিজয় দিবস অলিম্পিয়াডে অংশগ্রহণের পোস্টার`}
          shareText="আমি Our Narayanganj-এর বিজয় দিবস অলিম্পিয়াড ২০২৬-এ অংশ নিয়েছি।"
        />
      </div>
    </section>
  );
}
