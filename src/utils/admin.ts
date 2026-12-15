import type { AdminOverview, AdminSubmission } from "@/types/admin";
import type { EventType, SubmitReason } from "@/types/quiz";
import { bn } from "./bn";

const ZONE = "Asia/Dhaka";
const HOUR = 3_600_000;

export const clock = (iso: string, seconds = false) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined, hour12: false, timeZone: ZONE,
  }).format(new Date(iso));

export const dateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONE,
  }).format(new Date(iso));

/** 4m 07s */
export function duration(totalSec: number) {
  const s = Math.round(totalSec);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

/** For <input type="datetime-local">, always in Bangladesh time (UTC+6, no daylight saving). */
export const toDhakaInput = (iso: string) => new Date(new Date(iso).getTime() + 6 * HOUR).toISOString().slice(0, 16);
export const fromDhakaInput = (value: string) => `${value}:00+06:00`;

export const REASON_LABEL: Record<SubmitReason, string> = {
  manual: "Submitted",
  timeout: "Time ran out",
  exits: "Left too often",
};

export const EVENT_LABEL: Record<EventType, string> = {
  leave: "Left the page",
  reload: "Reloaded the page",
  split: "Split screen or small window",
  copy: "Tried to copy",
  paste: "Tried to paste",
  contextmenu: "Long press or right click",
  screenshot: "Screenshot key",
  devtools: "Tried to open developer tools",
  print: "Tried to print or save",
  gap: "Page stopped reporting (connection lost or tracking blocked)",
  device: "Continued on another device",
};

export type Concern = "none" | "some" | "high";

/** A pointer for where to look first, not a verdict. */
export function concern(s: AdminSubmission): Concern {
  const points =
    s.exits * 2 + (s.awayMs > 30_000 ? 2 : 0) + Math.min(s.otherFlags, 3) + s.correctAfterLeaving * 2 + (s.reason === "exits" ? 2 : 0) +
    (s.silentMs > 60_000 ? 2 : 0) + (s.sameDeviceAs ? 2 : 0);
  return points >= 6 ? "high" : points >= 2 ? "some" : "none";
}

/** Rank by position in the list, which the server already sorts by marks and then time. */
export function ranked(submissions: AdminSubmission[]) {
  let rank = 0;
  return submissions.map((s) => ({
    ...s,
    rank: s.submittedAt && s.reviewStatus !== "disqualified" ? ++rank : null,
  }));
}

export function resultPost({ submissions, total }: AdminOverview) {
  const list = ranked(submissions).filter((s) => s.rank);
  const line = (s: (typeof list)[number]) => `${bn(s.rank!)}. ${s.name} - ${bn(s.finalScore)}/${bn(total)}`;
  const top = list.slice(0, 5);
  const rest = list.slice(5);
  return [
    "বিজয় দিবস অলিম্পিয়াড ২০২৬: চূড়ান্ত ফলাফল",
    "",
    `মোট অংশগ্রহণকারী: ${bn(list.length)} জন`,
    "",
    "প্রথম ৫ জন (বিশেষ সার্টিফিকেট)",
    ...top.map(line),
    ...(rest.length ? ["", "অন্যান্য অংশগ্রহণকারী (Participation Certificate)", ...rest.map(line)] : []),
    "",
    "সমান নম্বরের ক্ষেত্রে কম সময়ে শেষ করা প্রতিযোগী এগিয়ে আছেন।",
    "সবাইকে বিজয় দিবসের শুভেচ্ছা।",
    "আয়োজনে: Our Narayanganj",
  ].join("\n");
}

export function resultsCsv({ submissions }: AdminOverview) {
  // A leading quote stops spreadsheets from running a name like "=cmd" as a formula and keeps the 0 in phone numbers.
  const cell = (value: string | number | null) => {
    const text = String(value ?? "");
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
  };
  const rows = ranked(submissions).map((s) => [
    s.rank, s.name, s.phone, s.email, s.finalScore, s.autoScore, s.answered, s.timeTakenSec,
    s.submittedAt ? dateTime(s.submittedAt) : "", s.reason ? REASON_LABEL[s.reason] : "In progress",
    s.exits, Math.round(s.awayMs / 1000), s.otherFlags, s.sameDeviceAs,
    s.reviewStatus, s.note,
  ]);
  const head = [
    "Rank", "Name", "Phone", "Gmail", "Final marks", "Auto marks", "Answered", "Time taken (s)", "Submitted at", "How",
    "Times left", "Seconds away", "Other flags", "Same device as", "Status", "Note",
  ];
  return `﻿${[head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}`;
}
