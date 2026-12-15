"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonClass, type ButtonVariant } from "@/components/common/Button";
import { useQuizPhase } from "@/hooks/useQuizPhase";
import { cn } from "@/utils/cn";

/** The one main action. Its words follow where this visitor is in the event. Before the start there is nothing to do yet, so it is hidden. */
export function EnterLink({ variant, className }: { variant?: ButtonVariant; className?: string }) {
  const { phase, data } = useQuizPhase();
  if (!data || (phase === "before" && !data.participant)) return null;

  const { attempt, participant, seatsTaken, settings } = data;
  const full = !participant && seatsTaken >= settings.seatLimit;
  let label = "রেজিস্ট্রেশন করুন";
  if (attempt?.status === "submitted") label = attempt.result ? "আমার ফলাফল দেখুন" : "আমার পোস্টার দেখুন";
  else if (attempt?.status === "active") label = "পরীক্ষায় ফিরে যান";
  else if (participant) label = phase === "open" ? "পরীক্ষা শুরু করুন" : "আমার পরীক্ষার পাতা";
  else if (phase === "closed") label = "প্রবেশ কোড দিয়ে ঢুকুন";
  else if (full) label = "আসন পূর্ণ, প্রবেশ করুন";

  // While the exam is open and this person can still take it, the button calls for attention.
  const calling = phase === "open" && attempt?.status !== "submitted" && !full;

  return (
    <Link href="/quiz" className={buttonClass(variant, cn(calling && "beckon", className))}>
      {label}
      {calling && <ArrowRight size={20} strokeWidth={2} className="nudge hidden sm:block" aria-hidden="true" />}
    </Link>
  );
}
