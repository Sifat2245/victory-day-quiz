"use client";

import { useCallback } from "react";
import { Modal } from "@/components/common/Modal";
import { ShareImage } from "@/components/shared/ShareImage";
import type { AdminOverview } from "@/types/admin";
import { ranked } from "@/utils/admin";
import { resultSheet, type ResultRow } from "@/utils/images/resultSheet";
import { smallButton } from "./ui";

const LABELS = {
  drawing: "Drawing the result sheet…",
  failed: "Could not draw the result sheet. Reload the page and try again.",
  download: "Download image",
  share: "Share",
};

/** The final list as a picture for the community. Disqualified people and phone numbers are left out. */
export function ResultSheet({ data, toReview, onClose }: { data: AdminOverview; toReview: number; onClose: () => void }) {
  const rows = ranked(data.submissions)
    .filter((s) => s.rank)
    .map((s): ResultRow => ({ rank: s.rank!, name: s.name, score: s.finalScore, timeTakenSec: s.timeTakenSec ?? 0 }));
  // As text, so the picture is only drawn again when a name or mark really changed.
  const key = JSON.stringify(rows);
  const draw = useCallback(() => resultSheet(JSON.parse(key), data.total), [key, data.total]);

  return (
    <Modal label="Result sheet" onClose={onClose} className="m-auto max-h-[94dvh] sm:w-[620px] overflow-y-auto rounded-2xl">
      <div lang="en" className="text-[15px] leading-normal">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Result sheet</h2>
            <p className="text-ink-2">
              Names, marks and times only.
              {toReview > 0 && <span className="text-sun-deep"> {toReview} still to review, so the list may change.</span>}
            </p>
          </div>
          <button type="button" className={smallButton} onClick={onClose}>Close</button>
        </div>
        <ShareImage
          draw={draw} fileName="victory-day-quiz-results.jpg" labels={LABELS} alt="Result sheet of the Victory Day quiz"
          shareText="বিজয় দিবস অলিম্পিয়াড ২০২৬: চূড়ান্ত ফলাফল"
        />
      </div>
    </Modal>
  );
}
