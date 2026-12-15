"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useSaveSettings } from "@/hooks/api/useAdmin";
import { errorMessage } from "@/services/http";
import type { AdminOverview } from "@/types/admin";
import type { Enforcement } from "@/types/quiz";
import { fromDhakaInput, toDhakaInput } from "@/utils/admin";

const input = "h-11 w-full rounded-lg border border-ink/25 bg-sheet px-3 tabular-nums";

export function Settings({ data: { settings, joinCode, resultsReleasedAt } }: { data: AdminOverview }) {
  const save = useSaveSettings();
  const [form, setForm] = useState({
    opens: toDhakaInput(settings.opensAt),
    entry: settings.closesAt ? "stopped" : "open",
    minutes: String(settings.durationSec / 60),
    seats: String(settings.seatLimit),
    exits: String(settings.maxExits),
    enforcement: settings.enforcement,
    joinCode: joinCode ?? "",
  });

  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => {
    save.reset();
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({
      opensAt: fromDhakaInput(form.opens),
      closed: form.entry === "stopped",
      durationSec: Math.round(Number(form.minutes) * 60),
      seatLimit: Number(form.seats),
      maxExits: Number(form.exits),
      enforcement: form.enforcement as Enforcement,
      joinCode: form.joinCode,
    });
  };

  return (
    <form onSubmit={submit} className="max-w-[620px]">
      <h1 className="text-xl font-semibold">Settings</h1>
      <p className="mt-1 text-ink-2">
        Open pages pick up changes within 15 seconds. People already taking the exam keep their original end time.
        Changing the start opens the exam again and hides released results.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Exam starts" hint="Bangladesh time">
          <input type="datetime-local" required className={input} value={form.opens}
            onChange={(event) => {
              set("opens")(event);
              setForm((current) => ({ ...current, entry: "open" }));
            }}
          />
        </Field>
        <Field label="After the start" hint={resultsReleasedAt ? "Stopped while results are public" : undefined}>
          <select className={input} disabled={!!resultsReleasedAt} value={form.entry} onChange={set("entry")}>
            <option value="open">Open until the seats are full</option>
            <option value="stopped">Stopped, nobody new can start</option>
          </select>
        </Field>
        <Field label="Exam length" hint="Minutes for each person">
          <input type="number" min={1} max={120} required className={input} value={form.minutes} onChange={set("minutes")} />
        </Field>
        <Field label="Seats">
          <input type="number" min={1} max={1000} required className={input} value={form.seats} onChange={set("seats")} />
        </Field>
        <Field label="When someone leaves the exam page">
          <select className={input} value={form.enforcement} onChange={set("enforcement")}>
            <option value="submit">Warn, then submit at the limit</option>
            <option value="log">Only record it</option>
          </select>
        </Field>
        <Field label="Exit limit" hint="Submits on this exit">
          <input
            type="number" min={1} max={20} required className={input} disabled={form.enforcement === "log"}
            value={form.exits} onChange={set("exits")}
          />
        </Field>
        <Field label="Group code" hint="Leave empty to let anyone register">
          <input maxLength={40} autoComplete="off" className={input} value={form.joinCode} onChange={set("joinCode")} />
        </Field>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <button
          type="submit" disabled={save.isPending}
          className="min-h-11 rounded-lg bg-flag px-5 font-semibold text-white hover:bg-flag-deep disabled:opacity-45"
        >
          {save.isPending ? "Saving…" : "Save settings"}
        </button>
        <span role="status" className={save.isError ? "text-sun-deep" : "text-flag"}>
          {save.isError ? errorMessage(save.error, "Could not save. Try again.") : save.isSuccess ? "Saved" : ""}
        </span>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      {hint && <span className="ml-2 text-sm text-ink-2">{hint}</span>}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}
