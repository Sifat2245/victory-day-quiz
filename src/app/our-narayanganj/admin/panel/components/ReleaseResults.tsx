"use client";

import { useState } from "react";
import { useReleaseResults } from "@/hooks/api/useAdmin";
import { errorMessage } from "@/services/http";
import { dateTime } from "@/utils/admin";
import { smallButton } from "./ui";

interface Props {
  releasedAt: string | null;
  submitted: number;
  toReview: number;
  active: number;
}

/** Until this is pressed, participants only see that their exam was received. */
export function ReleaseResults({ releasedAt, submitted, toReview, active }: Props) {
  const release = useReleaseResults();
  const [asking, setAsking] = useState(false);
  const set = (released: boolean) => release.mutate(released, { onSuccess: () => setAsking(false) });
  const warnings = [toReview > 0 && `${toReview} still to review`, active > 0 && `${active} still taking the exam`].filter(Boolean);

  return (
    <section className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-line bg-sheet px-5 py-4">
      <div>
        <h2 className="font-semibold">{releasedAt ? "Results are public" : "Results are hidden"}</h2>
        <p className="text-ink-2">
          {releasedAt
            ? `Participants can see their marks and rank since ${dateTime(releasedAt)}. Changes you make now show to them too.`
            : "Participants see that their exam was received, but no marks."}
        </p>
        {asking && warnings.length > 0 && <p className="font-medium text-sun-deep">{warnings.join(", ")}.</p>}
        {release.isError && <p role="alert" className="text-sun-deep">{errorMessage(release.error, "Could not save. Try again.")}</p>}
      </div>
      {releasedAt ? (
        <button type="button" className={smallButton} disabled={release.isPending} onClick={() => set(false)}>Hide results again</button>
      ) : asking ? (
        <span className="flex flex-wrap items-center gap-2">
          Show everyone their marks? Nobody new can start after this.
          <button
            type="button" disabled={release.isPending} onClick={() => set(true)}
            className="min-h-9 rounded-lg bg-flag px-3.5 font-medium text-white hover:bg-flag-deep disabled:opacity-45"
          >
            Yes, release
          </button>
          <button type="button" className={smallButton} onClick={() => setAsking(false)}>Not yet</button>
        </span>
      ) : (
        <button
          type="button" disabled={!submitted} onClick={() => setAsking(true)}
          className="min-h-10 rounded-lg bg-flag px-5 font-semibold text-white hover:bg-flag-deep disabled:opacity-45"
        >
          Release results
        </button>
      )}
    </section>
  );
}
