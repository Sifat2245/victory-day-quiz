import type { ReactNode } from "react";
import type { ReviewStatus } from "@/types/quiz";
import type { Concern } from "@/utils/admin";
import { cn } from "@/utils/cn";

export const smallButton =
  "inline-flex min-h-9 items-center justify-center rounded-lg border border-ink/20 bg-sheet px-3.5 font-medium transition-colors duration-150 hover:bg-ink/5 disabled:pointer-events-none disabled:opacity-45";

export const th = "whitespace-nowrap px-4 py-3 text-left font-medium text-ink-2";
export const td = "px-4 py-3 align-middle";

export function Dot({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={cn("size-2 shrink-0 rounded-full", className)} />
      {children}
    </span>
  );
}

export function StatusLabel({ status }: { status: ReviewStatus }) {
  if (status === "approved") return <Dot className="bg-flag">Approved</Dot>;
  if (status === "disqualified") return <Dot className="bg-sun-deep">Disqualified</Dot>;
  return <Dot className="bg-ink/30">To review</Dot>;
}

export function ConcernLabel({ level }: { level: Concern }) {
  if (level === "high") return <span className="whitespace-nowrap font-semibold text-sun-deep">Check carefully</span>;
  if (level === "some") return <span className="whitespace-nowrap text-[#8a5a00]">Some activity</span>;
  return <span className="text-ink-2">Clean</span>;
}
