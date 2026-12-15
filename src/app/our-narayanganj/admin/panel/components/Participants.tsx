"use client";

import { useState } from "react";
import { useRemoveParticipant } from "@/hooks/api/useAdmin";
import { errorMessage } from "@/services/http";
import type { AdminOverview, AdminParticipant } from "@/types/admin";
import { dateTime } from "@/utils/admin";
import { cn } from "@/utils/cn";
import { Dot, smallButton, td, th } from "./ui";

const STATE: Record<AdminParticipant["state"], [string, string]> = {
  registered: ["bg-ink/30", "Not started"],
  active: ["bg-sun-deep", "Taking it now"],
  submitted: ["bg-flag", "Submitted"],
};

export function Participants({ data }: { data: AdminOverview }) {
  const remove = useRemoveParticipant();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <>
      <div className="flex items-baseline gap-3">
        <h1 className="text-xl font-semibold">Participants</h1>
        <span className="tabular-nums text-ink-2">{data.participants.length} of {data.settings.seatLimit} seats</span>
      </div>
      <p className="mt-1 text-ink-2">
        The entry code lets a person back in on another phone. If someone loses theirs, send it to the number they registered with.
      </p>
      {remove.isError && (
        <p role="alert" className="mt-3 text-sun-deep">{errorMessage(remove.error, "Could not remove. Try again.")}</p>
      )}
      {!data.participants.length ? (
        <p className="mt-4 rounded-xl border border-line bg-sheet px-5 py-12 text-center text-ink-2">
          No registrations yet. Share the site link in your group to begin.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-sheet">
          <table className="w-full min-w-[920px] border-collapse tabular-nums">
            <thead className="border-b border-line">
              <tr>
                <th className={cn(th, "w-14 text-right")}>No.</th>
                <th className={th}>Name</th>
                <th className={th}>Phone</th>
                <th className={th}>Gmail</th>
                <th className={th}>Entry code</th>
                <th className={th}>Registered</th>
                <th className={th}>Exam</th>
                <th className={th}><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {data.participants.map((p, index) => (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className={cn(td, "text-right text-ink-2")}>{index + 1}</td>
                  <td className={td}>
                    <div className="font-semibold">{p.name}</div>
                    {p.sameDeviceAs && <div className="text-sm text-sun-deep">Same device as {p.sameDeviceAs}</div>}
                  </td>
                  <td className={td}>{p.phone}</td>
                  <td className={td}>{p.email}</td>
                  <td className={td}>{p.entryCode}</td>
                  <td className={cn(td, "whitespace-nowrap")}>{dateTime(p.createdAt)}</td>
                  <td className={td}><Dot className={STATE[p.state][0]}>{STATE[p.state][1]}</Dot></td>
                  <td className={cn(td, "whitespace-nowrap text-right")}>
                    {confirmId === p.id ? (
                      <span className="inline-flex items-center gap-2">
                        {p.state === "registered" ? "Free this seat?" : "Also deletes the exam."}
                        <button
                          type="button" className={cn(smallButton, "border-sun-deep text-sun-deep")} disabled={remove.isPending}
                          onClick={() => remove.mutate(p.id, { onSettled: () => setConfirmId(null) })}
                        >
                          Remove
                        </button>
                        <button type="button" className={smallButton} onClick={() => setConfirmId(null)}>Keep</button>
                      </span>
                    ) : (
                      <button
                        type="button" aria-label={`Remove ${p.name}`} onClick={() => setConfirmId(p.id)}
                        className="rounded px-2 py-1 text-ink-2 hover:text-sun-deep"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
