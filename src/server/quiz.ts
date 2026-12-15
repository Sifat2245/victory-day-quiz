import "server-only";
import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { AnswerInput, Enforcement, EventInput, EventResult, QuizState, SubmitReason } from "@/types/quiz";
import { query } from "./db";
import { ApiError } from "./http";
import { getQuestions, type Question } from "./questions";
import { clearLimit, limit } from "./rateLimit";
import { optionOrder, questionsFor } from "./shuffle";

const COOKIE = "on_quiz";
/** Marks the browser itself, so two registrations from one phone are visible to the admin. */
const DEVICE_COOKIE = "on_device";
/** Answers arriving this long after the deadline are still accepted, to allow for slow networks. */
export const GRACE_SEC = 5;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Six digits that let a participant back in on another device. Derived, so nothing extra is stored. */
export function entryCode(participantId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET must be set");
  const digest = createHmac("sha256", secret).update(`entry:${participantId}`).digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

interface SessionRow {
  now: Date;
  opens_at: Date;
  closes_at: Date | null;
  duration_sec: number;
  seat_limit: number;
  max_exits: number;
  enforcement: Enforcement;
  needs_code: boolean;
  seats_taken: number;
  participant_id: string | null;
  name: string;
  phone: string;
  attempt_id: string | null;
  seed: number;
  started_at: Date;
  deadline_at: Date;
  submitted_at: Date | null;
  submit_reason: SubmitReason | null;
  final_score: number;
  disqualified: boolean;
  rank: number;
  released: boolean;
  exit_count: number;
  answers: { question_id: number; choice: number; time_ms: number }[];
}

async function loadSession(): Promise<SessionRow> {
  const token = (await cookies()).get(COOKIE)?.value;
  const [row] = await query<SessionRow>(
    `select now() as now, s.opens_at, s.closes_at, s.duration_sec, s.seat_limit, s.max_exits, s.enforcement,
            s.join_code is not null as needs_code,
            (select count(*)::int from participants) as seats_taken,
            p.id as participant_id, p.name, p.phone,
            a.id as attempt_id, a.seed, a.started_at, a.deadline_at, a.submitted_at, a.submit_reason,
            s.results_released_at is not null as released,
            a.review_status = 'disqualified' as disqualified,
            coalesce(a.manual_score, a.auto_score, 0) as final_score,
            -- same order as the admin's list: marks, then time taken
            (select count(*)::int + 1 from attempts o
              where o.submitted_at is not null and o.review_status <> 'disqualified' and o.id <> a.id
                and (-coalesce(o.manual_score, o.auto_score, 0), o.submitted_at - o.started_at, o.started_at)
                  < (-coalesce(a.manual_score, a.auto_score, 0), a.submitted_at - a.started_at, a.started_at)) as rank,
            (select count(*)::int from events e where e.attempt_id = a.id and e.type = 'leave') as exit_count,
            coalesce((select json_agg(json_build_object('question_id', question_id, 'choice', choice, 'time_ms', time_ms))
                      from answers where attempt_id = a.id), '[]') as answers
       from settings s
       left join participants p on p.token_hash = $1
       left join attempts a on a.participant_id = p.id
      where s.id = 1`,
    [token ? hash(token) : ""],
  );
  if (!row) throw new Error("settings row missing, run npm run db:setup");
  return row;
}

/** Closes an attempt once and stores its score in the same statement. Safe to call repeatedly. */
export async function finalize(attemptId: string, reason: SubmitReason) {
  await query(
    `update attempts a
        set submitted_at = least(now(), a.deadline_at),
            submit_reason = $2,
            auto_score = (select count(*) from answers where attempt_id = a.id and is_correct)
      where a.id = $1 and a.submitted_at is null`,
    [attemptId, reason],
  );
}

function toState(row: SessionRow, questions: Question[]): QuizState {
  const state: QuizState = {
    // The database clock decides who is on time, so the browser is synced to it as well.
    serverNow: row.now.toISOString(),
    settings: {
      opensAt: row.opens_at.toISOString(),
      closesAt: row.closes_at?.toISOString() ?? null,
      durationSec: row.duration_sec,
      seatLimit: row.seat_limit,
      maxExits: row.max_exits,
      enforcement: row.enforcement,
    },
    seatsTaken: row.seats_taken,
    needsCode: row.needs_code,
    participant: row.participant_id
      ? { name: row.name, phone: row.phone, entryCode: entryCode(row.participant_id) }
      : null,
    attempt: null,
  };

  if (!row.attempt_id) return state;

  if (row.submitted_at) {
    state.attempt = {
      status: "submitted",
      result: !row.released
        ? null
        : row.disqualified
          ? { disqualified: true }
          : { disqualified: false, score: row.final_score, rank: row.rank },
      total: questions.length,
      answered: row.answers.length,
      timeTakenSec: Math.round((row.submitted_at.getTime() - row.started_at.getTime()) / 1000),
      submittedAt: row.submitted_at.toISOString(),
      reason: row.submit_reason ?? "manual",
    };
    return state;
  }

  state.attempt = {
    status: "active",
    deadlineAt: row.deadline_at.toISOString(),
    exitCount: row.exit_count,
    questions: questionsFor(questions, row.seed).map((q) => ({
      id: q.id,
      text: q.text,
      options: optionOrder(row.seed, q.id).map((index) => q.options[index]),
    })),
    answers: Object.fromEntries(
      row.answers.map((a) => [a.question_id, optionOrder(row.seed, a.question_id).indexOf(a.choice)]),
    ),
    times: Object.fromEntries(row.answers.map((a) => [a.question_id, a.time_ms])),
  };
  return state;
}

export async function getState(): Promise<QuizState> {
  const [session, questions] = await Promise.all([loadSession(), getQuestions()]);
  let row = session;
  if (row.attempt_id && !row.submitted_at && row.now.getTime() > row.deadline_at.getTime() + GRACE_SEC * 1000) {
    await finalize(row.attempt_id, "timeout");
    row = await loadSession();
  }
  return toState(row, questions);
}

// ---- registration ----

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const latinDigits = (text: string) => text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

const normalisePhone = (value: unknown) =>
  latinDigits(String(value ?? "")).replace(/\D/g, "").replace(/^(?:00)?88(?=01)/, "").slice(0, 20);

export function parseRegistration(body: Record<string, unknown>) {
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const phone = normalisePhone(body.phone);
  const email = String(body.email ?? "").trim().toLowerCase();

  if (name.length < 2 || name.length > 80) throw new ApiError(400, "আপনার পুরো নাম লিখুন।");
  if (!/^01[3-9]\d{8}$/.test(phone)) throw new ApiError(400, "সঠিক মোবাইল নম্বর লিখুন, যেমন 01712345678।");
  if (!/^[a-z0-9.+_-]+@gmail\.com$/.test(email) || email.length > 120)
    throw new ApiError(400, "সঠিক Gmail ঠিকানা লিখুন, যেমন name@gmail.com।");

  // Gmail ignores dots and anything after "+", so these are the same inbox.
  const emailKey = `${email.split("@")[0].split("+")[0].replaceAll(".", "")}@gmail.com`;
  return { name, phone, email, emailKey };
}

export interface Visitor {
  ip: string | null;
  userAgent: string | null;
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

async function signIn(token: string) {
  (await cookies()).set(COOKIE, token, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 14 });
}

async function deviceId() {
  const jar = await cookies();
  const id = jar.get(DEVICE_COOKIE)?.value ?? randomUUID();
  jar.set(DEVICE_COOKIE, id, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 365 });
  return id.slice(0, 64);
}

const REFUSED: Record<string, [number, string]> = {
  exists: [409, "এই মোবাইল নম্বর বা Gmail দিয়ে আগে রেজিস্ট্রেশন হয়েছে। প্রবেশ কোড দিয়ে ঢুকুন।"],
  early: [403, "রেজিস্ট্রেশন এখনো শুরু হয়নি।"],
  closed: [403, "রেজিস্ট্রেশনের সময় শেষ হয়ে গেছে।"],
  full: [403, "দুঃখিত, সব আসন পূর্ণ হয়ে গেছে।"],
  code: [403, "গ্রুপ কোডটি সঠিক নয়। গ্রুপে দেওয়া কোডটি দেখে আবার লিখুন।"],
};

export async function register(body: Record<string, unknown>, { ip, userAgent }: Visitor) {
  const { name, phone, email, emailKey } = parseRegistration(body);
  await limit(`register:${ip ?? "local"}`, 40, 3600, "অনেকবার চেষ্টা হয়েছে। এক ঘণ্টা পর আবার চেষ্টা করুন।");

  const token = randomBytes(32).toString("hex");
  const [{ result }] = await query<{ result: string }>(
    "select register_participant($1,$2,$3,$4,$5,$6,$7,$8,$9) as result",
    [name, phone, email, emailKey, hash(token), ip, userAgent, await deviceId(), String(body.joinCode ?? "").trim()],
  );
  if (result !== "ok") {
    const [status, message] = REFUSED[result];
    throw new ApiError(status, message);
  }
  await signIn(token);
}

/** Back in on a new device, with the phone number and the personal entry code. Signs the old device out. */
export async function reenter(body: Record<string, unknown>, { ip, userAgent }: Visitor) {
  const phone = normalisePhone(body.phone);
  const code = latinDigits(String(body.code ?? "")).replace(/\D/g, "");
  const wrong = new ApiError(403, "মোবাইল নম্বর বা প্রবেশ কোড মিলছে না।");
  const wait = "অনেকবার ভুল হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন, অথবা আয়োজকদের জানান।";
  await limit(`enter-ip:${ip ?? "local"}`, 40, 900, wait);
  await limit(`enter:${phone}`, 6, 900, wait);

  const [participant] = await query<{ id: string }>("select id from participants where phone = $1", [phone]);
  if (!participant || code.length !== 6) throw wrong;
  if (!timingSafeEqual(Buffer.from(code), Buffer.from(entryCode(participant.id)))) throw wrong;

  const token = randomBytes(32).toString("hex");
  const device = await deviceId();
  await query(
    `with p as (
       update participants set token_hash = $2, ip = $3, user_agent = $4, device_id = $5 where id = $1 returning id
     )
     insert into events (id, attempt_id, type)
     select gen_random_uuid(), a.id, 'device' from attempts a join p on p.id = a.participant_id where a.submitted_at is null`,
    [participant.id, hash(token), ip, userAgent, device],
  );
  await clearLimit(`enter:${phone}`);
  await signIn(token);
}

// ---- exam ----

export async function startAttempt() {
  const row = await loadSession();
  if (!row.participant_id) throw new ApiError(401, "আগে রেজিস্ট্রেশন করুন।");
  if (row.attempt_id) return;
  if (row.now < row.opens_at) throw new ApiError(403, "পরীক্ষা এখনো শুরু হয়নি।");
  if (row.closes_at && row.now > row.closes_at) throw new ApiError(403, "পরীক্ষা শুরু করার সময় শেষ হয়ে গেছে।");
  await query(
    `insert into attempts (participant_id, seed, deadline_at, last_seen_at)
     select $1, $2, now() + make_interval(secs => duration_sec), now()
       from settings where id = 1 and now() >= opens_at and (closes_at is null or now() <= closes_at)
     on conflict (participant_id) do nothing`,
    [row.participant_id, randomInt(1, 2 ** 31 - 1)],
  );
}

async function requireAttempt() {
  const row = await loadSession();
  if (!row.participant_id) throw new ApiError(401, "আপনি অন্য ডিভাইস থেকে প্রবেশ করেছেন। প্রবেশ কোড দিয়ে আবার ঢুকুন।");
  if (!row.attempt_id) throw new ApiError(409, "পরীক্ষা এখনো শুরু করেননি।");
  return { ...row, attempt_id: row.attempt_id };
}

function parseAnswer(input: unknown, seed: number, questions: Question[]) {
  const { questionId, choice, timeMs } = (input ?? {}) as Partial<AnswerInput>;
  const question = questions.find((q) => q.id === Number(questionId));
  if (!question || !Number.isInteger(choice) || choice! < 0 || choice! > 3) throw new ApiError(400, "উত্তরটি সঠিক নয়।");
  const original = optionOrder(seed, question.id)[choice!];
  return {
    questionId: question.id,
    choice: original,
    correct: original === question.answer,
    timeMs: Math.min(Math.max(Math.round(Number(timeMs) || 0), 0), 7_200_000),
  };
}

async function saveAnswers(attemptId: string, answers: ReturnType<typeof parseAnswer>[]) {
  if (!answers.length) return;
  await query(
    `insert into answers (attempt_id, question_id, choice, is_correct, time_ms)
     select $1, x.question_id, x.choice, x.is_correct, x.time_ms
       from unnest($2::int[], $3::int[], $4::boolean[], $5::int[]) as x(question_id, choice, is_correct, time_ms)
      where exists (select 1 from attempts where id = $1 and submitted_at is null
                      and now() < deadline_at + make_interval(secs => ${GRACE_SEC}))
     on conflict (attempt_id, question_id) do update
        set choice = excluded.choice,
            is_correct = excluded.is_correct,
            time_ms = greatest(answers.time_ms, excluded.time_ms),
            changes = answers.changes + (answers.choice <> excluded.choice)::int,
            updated_at = case when answers.choice <> excluded.choice then now() else answers.updated_at end`,
    [
      attemptId,
      answers.map((a) => a.questionId),
      answers.map((a) => a.choice),
      answers.map((a) => a.correct),
      answers.map((a) => a.timeMs),
    ],
  );
}

export async function answer(body: Record<string, unknown>) {
  const [row, questions] = await Promise.all([requireAttempt(), getQuestions()]);
  if (row.submitted_at) throw new ApiError(409, "পরীক্ষা জমা হয়ে গেছে।");
  await saveAnswers(row.attempt_id, [parseAnswer(body, row.seed, questions)]);
}

export async function submit(body: Record<string, unknown>) {
  const [row, questions] = await Promise.all([requireAttempt(), getQuestions()]);
  if (row.submitted_at) return;
  const answers = Array.isArray(body.answers) ? body.answers.slice(0, questions.length) : [];
  const unique = new Map(answers.map((a) => parseAnswer(a, row.seed, questions)).map((a) => [a.questionId, a]));
  await saveAnswers(row.attempt_id, [...unique.values()]);
  await finalize(row.attempt_id, row.now >= row.deadline_at ? "timeout" : "manual");
}

export async function recordEvent(event: EventInput): Promise<EventResult> {
  const row = await requireAttempt();
  // A "leave" is sent the moment the person goes away and again, with the same id, when they return.
  const [result] = await query<{ exits: number }>(
    `with saved as (
       insert into events (id, attempt_id, type, question_id, duration_ms, detail)
       select $1, $2, $3, $4, $5, $6
        where (select count(*) from events where attempt_id = $2) < 400
          and (exists (select 1 from attempts where id = $2 and submitted_at is null)
               or exists (select 1 from events where id = $1))
       -- how long they were away is measured here, the browser's own number is not trusted
       on conflict (id) do update
         set duration_ms = round(extract(epoch from now() - events.created_at) * 1000)
         where events.attempt_id = excluded.attempt_id and events.duration_ms is null
       returning id, type
     )
     select (select count(*)::int from events where attempt_id = $2 and type = 'leave' and id <> $1)
          + (select count(*)::int from saved where type = 'leave') as exits`,
    [event.id, row.attempt_id, event.type, event.questionId ?? null, event.durationMs ?? null, event.detail ?? null],
  );
  let submitted = row.submitted_at !== null;
  if (!submitted && event.type === "leave" && row.enforcement === "submit" && result.exits >= row.max_exits) {
    await finalize(row.attempt_id, "exits");
    submitted = true;
  }
  return { exitCount: result.exits, submitted };
}

const SILENCE_SEC = 25;

/**
 * The exam page checks in every few seconds. If it goes quiet without reporting why (tracking blocked, network cut),
 * the silence itself is recorded.
 */
export async function ping(): Promise<{ submitted: boolean }> {
  const token = (await cookies()).get(COOKIE)?.value;
  const rows = await query<{ submitted: boolean }>(
    `with a as (
       select a.id, a.last_seen_at, a.submitted_at
         from attempts a join participants p on p.id = a.participant_id
        where p.token_hash = $1
     ), seen as (
       update attempts set last_seen_at = now() from a where attempts.id = a.id and a.submitted_at is null
     ), gap as (
       insert into events (id, attempt_id, type, duration_ms, created_at)
       select gen_random_uuid(), a.id, 'gap', round(extract(epoch from now() - a.last_seen_at) * 1000), a.last_seen_at
         from a
        where a.submitted_at is null and a.last_seen_at < now() - make_interval(secs => ${SILENCE_SEC})
          and not exists (select 1 from events e where e.attempt_id = a.id and e.type in ('leave', 'reload', 'device')
                            and e.created_at > a.last_seen_at - interval '15 seconds')
     )
     select submitted_at is not null as submitted from a`,
    [token ? hash(token) : ""],
  );
  if (!rows.length) throw new ApiError(401, "আপনি অন্য ডিভাইস থেকে প্রবেশ করেছেন। প্রবেশ কোড দিয়ে আবার ঢুকুন।");
  return rows[0];
}
