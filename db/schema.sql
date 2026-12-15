-- Safe to run more than once.
create table if not exists settings (
  id            int primary key default 1 check (id = 1),
  opens_at      timestamptz not null,
  closes_at     timestamptz,
  duration_sec  int  not null default 900 check (duration_sec between 60 and 7200),
  seat_limit    int  not null default 20  check (seat_limit between 1 and 1000),
  max_exits     int  not null default 3   check (max_exits between 1 and 20),
  enforcement   text not null default 'submit' check (enforcement in ('submit', 'log'))
);

-- Empty while people may still register and start. Set when an admin stops it.
alter table settings alter column closes_at drop not null;

insert into settings (id, opens_at)
values (1, '2026-12-16 12:00+06')
on conflict (id) do nothing;

create table if not exists participants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text not null unique,
  email       text not null,
  email_key   text not null unique,
  token_hash  text not null unique,
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now()
);

create table if not exists attempts (
  id              uuid primary key default gen_random_uuid(),
  participant_id  uuid not null unique references participants(id) on delete cascade,
  seed            int  not null,
  started_at      timestamptz not null default now(),
  deadline_at     timestamptz not null,
  submitted_at    timestamptz,
  submit_reason   text check (submit_reason in ('manual', 'timeout', 'exits')),
  auto_score      int,
  manual_score    int,
  review_status   text not null default 'pending' check (review_status in ('pending', 'approved', 'disqualified')),
  admin_note      text not null default ''
);

create table if not exists answers (
  attempt_id   uuid not null references attempts(id) on delete cascade,
  question_id  int  not null,
  choice       int  not null check (choice between 0 and 3),
  is_correct   boolean not null,
  time_ms      int  not null default 0,
  changes      int  not null default 0,
  updated_at   timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

create table if not exists events (
  id           uuid primary key,
  attempt_id   uuid not null references attempts(id) on delete cascade,
  type         text not null,
  question_id  int,
  duration_ms  int,
  detail       text,
  created_at   timestamptz not null default now()
);
create index if not exists events_attempt_idx on events (attempt_id, created_at);

-- Questions live here, not in the code, so the repository never contains the answers.
create table if not exists questions (
  id           int primary key,
  text         text not null,
  options      jsonb not null check (jsonb_array_length(options) = 4),
  answer       int not null check (answer between 0 and 3),
  explanation  text not null default ''
);

-- When set, people must type this code to register. Share it only in the participants' group.
alter table settings add column if not exists join_code text;
-- Participants see their marks only after an admin releases them.
alter table settings add column if not exists results_released_at timestamptz;
alter table participants add column if not exists device_id text;
alter table attempts add column if not exists last_seen_at timestamptz;

create table if not exists rate_limits (
  key       text primary key,
  count     int not null,
  reset_at  timestamptz not null
);

-- One registration at a time, so two people can never take the last seat together.
-- A function keeps it to a single trip to the database, so the queue stays short. Returns what went wrong, or 'ok'.
create or replace function register_participant(
  p_name text, p_phone text, p_email text, p_email_key text, p_token_hash text,
  p_ip text, p_user_agent text, p_device_id text, p_join_code text
) returns text language plpgsql as $$
declare
  s settings;
begin
  perform pg_advisory_xact_lock(1971);
  select * into s from settings where id = 1;
  if exists (select 1 from participants where phone = p_phone or email_key = p_email_key) then return 'exists'; end if;
  if now() < s.opens_at then return 'early'; end if;
  if now() > s.closes_at then return 'closed'; end if;
  if (select count(*) from participants) >= s.seat_limit then return 'full'; end if;
  if s.join_code is not null and lower(s.join_code) <> lower(p_join_code) then return 'code'; end if;
  insert into participants (name, phone, email, email_key, token_hash, ip, user_agent, device_id)
  values (p_name, p_phone, p_email, p_email_key, p_token_hash, p_ip, p_user_agent, p_device_id);
  return 'ok';
end $$;
