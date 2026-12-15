import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type {
  AdminAnswer, AdminEvent, AdminOverview, AdminParticipant, AdminSubmission, AdminSubmissionDetail,
} from "@/types/admin";
import { query } from "./db";
import { ApiError } from "./http";
import { getQuestions } from "./questions";
import { entryCode, GRACE_SEC } from "./quiz";
import { clearLimit, limit } from "./rateLimit";

const COOKIE = "on_admin";
const HOURS = 12;

function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) throw new Error("SESSION_SECRET and ADMIN_PASSWORD must be set");
  // The password is part of the key, so changing it signs every admin out.
  return createHmac("sha256", `${secret}:${password}`).update(value).digest("hex");
}

function equal(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function isAdmin() {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(expires && signature) && equal(signature, sign(expires)) && Number(expires) > Date.now();
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new ApiError(401, "Please sign in again.");
}

export async function login(password: string, ip: string) {
  const key = `admin:${ip}`;
  await limit(key, 8, 900, "Too many attempts. Try again in 15 minutes.");
  if (!equal(sign(`login:${password}`), sign(`login:${process.env.ADMIN_PASSWORD}`))) throw new ApiError(401, "Wrong password.");
  await clearLimit(key);
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

interface OverviewRow {
  now: Date;
  opens_at: Date; closes_at: Date | null; duration_sec: number; seat_limit: number; max_exits: number;
  enforcement: "submit" | "log";
  join_code: string | null;
  results_released_at: Date | null;
  participants: AdminParticipant[];
  submissions: AdminSubmission[];
}

export async function overview(): Promise<AdminOverview> {
  // Close attempts whose time ran out while the participant's browser was gone.
  await query(
    `update attempts a
        set submitted_at = a.deadline_at, submit_reason = 'timeout',
            auto_score = (select count(*) from answers where attempt_id = a.id and is_correct)
      where a.submitted_at is null and now() > a.deadline_at + make_interval(secs => ${GRACE_SEC})`,
  );
  const [row] = await query<OverviewRow>(
    `select now() as now, s.*,
       coalesce((select json_agg(json_build_object(
           'id', p.id, 'name', p.name, 'phone', p.phone, 'email', p.email, 'ip', p.ip, 'createdAt', p.created_at,
           'attemptId', a.id,
           'sameDeviceAs', (select string_agg(o.name, ', ') from participants o where o.device_id = p.device_id and o.id <> p.id),
           'state', case when a.id is null then 'registered' when a.submitted_at is null then 'active' else 'submitted' end
         ) order by p.created_at)
         from participants p left join attempts a on a.participant_id = p.id), '[]') as participants,
       coalesce((select json_agg(json_build_object(
           'id', a.id, 'name', p.name, 'phone', p.phone, 'email', p.email,
           'startedAt', a.started_at, 'deadlineAt', a.deadline_at, 'submittedAt', a.submitted_at, 'reason', a.submit_reason,
           'autoScore', coalesce(a.auto_score, n.correct), 'manualScore', a.manual_score,
           'finalScore', coalesce(a.manual_score, a.auto_score, n.correct),
           'answered', n.answered,
           'timeTakenSec', round(extract(epoch from a.submitted_at - a.started_at)),
           'reviewStatus', a.review_status, 'note', a.admin_note,
           'exits', e.exits, 'awayMs', e.away, 'otherFlags', e.other, 'correctAfterLeaving', c.n,
           'sameDeviceAs', (select string_agg(o.name, ', ') from participants o where o.device_id = p.device_id and o.id <> p.id),
           'silentMs', e.silent + greatest(0, extract(epoch from coalesce(a.submitted_at, now()) - coalesce(a.last_seen_at, a.started_at)) * 1000 - 30000)::int
         ) order by (a.review_status = 'disqualified'), (a.submitted_at is null),
                    coalesce(a.manual_score, a.auto_score, n.correct) desc, a.submitted_at - a.started_at, a.started_at)
         from attempts a
         join participants p on p.id = a.participant_id
         cross join lateral (select count(*)::int as answered, (count(*) filter (where is_correct))::int as correct
                               from answers where attempt_id = a.id) n
         cross join lateral (select (count(*) filter (where type = 'leave'))::int as exits,
                                    coalesce(sum(duration_ms) filter (where type = 'leave'), 0)::int as away,
                                    (count(*) filter (where type not in ('leave', 'reload', 'gap')))::int as other,
                                    coalesce(sum(duration_ms) filter (where type = 'gap'), 0)::int as silent
                               from events where attempt_id = a.id) e
         cross join lateral (select count(*)::int as n from answers x where x.attempt_id = a.id and x.is_correct
                               and exists (select 1 from events v where v.attempt_id = a.id and v.type = 'leave'
                                             and v.question_id = x.question_id)) c), '[]') as submissions
     from settings s where s.id = 1`,
  );
  return {
    serverNow: row.now.toISOString(),
    total: (await getQuestions()).length,
    joinCode: row.join_code,
    resultsReleasedAt: row.results_released_at?.toISOString() ?? null,
    settings: {
      opensAt: row.opens_at.toISOString(),
      closesAt: row.closes_at?.toISOString() ?? null,
      durationSec: row.duration_sec,
      seatLimit: row.seat_limit,
      maxExits: row.max_exits,
      enforcement: row.enforcement,
    },
    participants: row.participants.map((p) => ({ ...p, entryCode: entryCode(p.id) })),
    submissions: row.submissions,
  };
}

export async function submissionDetail(id: string): Promise<AdminSubmissionDetail> {
  const [questions, answers, events] = await Promise.all([
    getQuestions(),
    query<{ question_id: number; choice: number; time_ms: number; changes: number }>(
      "select question_id, choice, time_ms, changes from answers where attempt_id = $1",
      [id],
    ),
    query<{ id: string; type: AdminEvent["type"]; question_id: number | null; duration_ms: number | null; detail: string | null; created_at: Date }>(
      "select id, type, question_id, duration_ms, detail, created_at from events where attempt_id = $1 order by created_at",
      [id],
    ),
  ]);
  const byId = new Map(answers.map((a) => [a.question_id, a]));
  return {
    answers: questions.map((q): AdminAnswer => {
      const given = byId.get(q.id);
      return {
        questionId: q.id,
        text: q.text,
        options: q.options,
        correct: q.answer,
        choice: given?.choice ?? null,
        timeMs: given?.time_ms ?? 0,
        changes: given?.changes ?? 0,
        explanation: q.explanation,
      };
    }),
    events: events.map((e) => ({
      id: e.id,
      type: e.type,
      questionId: e.question_id,
      durationMs: e.duration_ms,
      detail: e.detail,
      createdAt: e.created_at.toISOString(),
    })),
  };
}

export async function review(id: string, body: Record<string, unknown>) {
  const { manualScore, reviewStatus, note } = body;
  const total = (await getQuestions()).length;
  if (manualScore !== null && !(Number.isInteger(manualScore) && Number(manualScore) >= 0 && Number(manualScore) <= total))
    throw new ApiError(400, `Marks must be a whole number from 0 to ${total}.`);
  if (!["pending", "approved", "disqualified"].includes(String(reviewStatus))) throw new ApiError(400, "Unknown status.");
  await query("update attempts set manual_score = $2, review_status = $3, admin_note = $4 where id = $1", [
    id, manualScore, reviewStatus, String(note ?? "").slice(0, 1000),
  ]);
}

/** Deletes the attempt with its answers and log, so the participant can start again. */
export async function resetAttempt(id: string) {
  await query("delete from attempts where id = $1", [id]);
}

export async function removeParticipant(id: string) {
  await query("delete from participants where id = $1", [id]);
}

/** Shows every participant their marks, or hides them again. Nobody can start any more once marks are public. */
export async function releaseResults(released: boolean) {
  await query(
    `update settings set results_released_at = case when $1 then coalesce(results_released_at, now()) end,
            closes_at = case when $1 then least(closes_at, now()) else closes_at end
      where id = 1`,
    [released],
  );
}

export async function updateSettings(body: Record<string, unknown>) {
  const opens = new Date(String(body.opensAt));
  const whole = (value: unknown, min: number, max: number, label: string) => {
    if (!Number.isInteger(value) || Number(value) < min || Number(value) > max)
      throw new ApiError(400, `${label} must be between ${min} and ${max}.`);
    return Number(value);
  };
  if (Number.isNaN(opens.getTime())) throw new ApiError(400, "Enter a valid start time.");
  if (!["submit", "log"].includes(String(body.enforcement))) throw new ApiError(400, "Unknown rule.");
  await query(
    // While marks are public nobody new may start.
    // A new start time means a new exam, so it is open again and marks go back to being hidden.
    `update settings set opens_at=$1, duration_sec=$3, seat_limit=$4, max_exits=$5, enforcement=$6, join_code=$7,
            closes_at = case when opens_at = $1 and ($2 or results_released_at is not null) then least(closes_at, now()) end,
            results_released_at = case when opens_at = $1 then results_released_at end
      where id = 1`,
    [
      opens, body.closed === true,
      whole(body.durationSec, 60, 7200, "Duration (seconds)"),
      whole(body.seatLimit, 1, 1000, "Seats"),
      whole(body.maxExits, 1, 20, "Exit limit"),
      body.enforcement,
      String(body.joinCode ?? "").trim().slice(0, 40) || null,
    ],
  );
}
