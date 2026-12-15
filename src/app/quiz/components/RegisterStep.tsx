"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/common/Button";
import { useEnter, useRegister } from "@/hooks/api/useQuiz";
import { useQuizPhase } from "@/hooks/useQuizPhase";
import { errorMessage, errorStatus } from "@/services/http";
import { bn, bnTime } from "@/utils/bn";
import { StepShell } from "./StepShell";
import { WaitingDial } from "./WaitingDial";

/** A new registration, once the exam has opened. The entry code is only asked for when someone is already registered or no seat is left. */
export function RegisterStep() {
  const { data, phase, secondsLeft } = useQuizPhase();
  const [knownPhone, setKnownPhone] = useState<string | null>(null);
  const full = data ? data.seatsTaken >= data.settings.seatLimit : false;
  const closed = phase === "closed";

  if (phase === "before" && data)
    return (
      <StepShell>
        <h1 className="text-[34px]">রেজিস্ট্রেশন শুরু হতে বাকি</h1>
        <WaitingDial secondsLeft={secondsLeft} />
        <p className="mt-6 text-lg text-ink-2">
          {bnTime(data.settings.opensAt)} বাজলে এই পাতাতেই রেজিস্ট্রেশনের ফর্ম আসবে। রেজিস্ট্রেশন করেই পরীক্ষা শুরু করতে পারবেন।
        </p>
      </StepShell>
    );

  if (knownPhone !== null || closed || full)
    return (
      <StepShell>
        <h1 className="text-[34px]">কোড দিয়ে প্রবেশ</h1>
        <p className="mt-2 text-lg text-ink-2">
          {knownPhone !== null
            ? "এই মোবাইল নম্বর বা Gmail দিয়ে আগেই রেজিস্ট্রেশন হয়েছে। রেজিস্ট্রেশনের সময় পাওয়া ৬ সংখ্যার প্রবেশ কোড দিন।"
            : `${closed ? "নতুন রেজিস্ট্রেশন বন্ধ।" : "সব আসন পূর্ণ।"} আগে রেজিস্ট্রেশন করে থাকলে মোবাইল নম্বর ও আপনার ৬ সংখ্যার প্রবেশ কোড দিন।`}
        </p>
        <EnterForm startPhone={knownPhone ?? ""} />
        {knownPhone !== null && !closed && !full && (
          <button
            type="button" onClick={() => setKnownPhone(null)}
            className="mt-6 min-h-11 rounded text-left font-semibold text-flag underline underline-offset-4"
          >
            ফিরে যান
          </button>
        )}
      </StepShell>
    );

  return (
    <StepShell>
      <h1 className="text-[34px]">রেজিস্ট্রেশন</h1>
      {data && <p className="mt-2 text-lg text-ink-2">আসন বাকি {bn(data.settings.seatLimit - data.seatsTaken)}টি।</p>}
      <RegisterForm needsCode={data?.needsCode ?? false} onKnown={setKnownPhone} />
    </StepShell>
  );
}

function RegisterForm({ needsCode, onKnown }: { needsCode: boolean; onKnown: (phone: string) => void }) {
  const register = useRegister();
  const [form, setForm] = useState({ name: "", phone: "", email: "", joinCode: "" });
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));
  const ready = form.name.trim() && form.phone.trim() && form.email.trim() && (!needsCode || form.joinCode.trim());

  const submit = (event: FormEvent) => {
    event.preventDefault();
    register.mutate(form, { onError: (error) => errorStatus(error) === 409 && onKnown(form.phone) });
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      <Field label="পুরো নাম" hint="সার্টিফিকেটে এই নামই লেখা হবে">
        <input className="field" name="name" autoComplete="name" required maxLength={80} value={form.name} onChange={set("name")} />
      </Field>
      <PhoneField value={form.phone} onChange={set("phone")} />
      <Field label="Gmail">
        <input
          className="field" name="email" type="email" inputMode="email" autoComplete="email" required
          placeholder="name@gmail.com" value={form.email} onChange={set("email")}
        />
      </Field>
      {needsCode && (
        <Field label="গ্রুপ কোড" hint="আমাদের গ্রুপে দেওয়া আছে">
          <input className="field" name="joinCode" autoComplete="off" required maxLength={40} value={form.joinCode} onChange={set("joinCode")} />
        </Field>
      )}
      <Problem error={register.error} />
      <Button type="submit" className="w-full" disabled={register.isPending || !ready}>
        {register.isPending ? "অপেক্ষা করুন…" : "রেজিস্ট্রেশন করুন"}
      </Button>
      <p className="text-sm text-ink-2">আপনার তথ্য শুধু এই আয়োজনের ফলাফল ও সার্টিফিকেটের কাজে আয়োজকরা ব্যবহার করবেন।</p>
    </form>
  );
}

function EnterForm({ startPhone }: { startPhone: string }) {
  const enter = useEnter();
  const [phone, setPhone] = useState(startPhone);
  const [code, setCode] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    enter.mutate({ phone, code });
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      <PhoneField value={phone} onChange={(event) => setPhone(event.target.value)} />
      <Field label="প্রবেশ কোড" hint="কোড হারিয়ে গেলে আয়োজকদের জানান">
        <input
          className="field tabular-nums" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={6}
          value={code} onChange={(event) => setCode(event.target.value)}
        />
      </Field>
      <Problem error={enter.error} />
      <Button type="submit" className="w-full" disabled={enter.isPending || !phone.trim() || !code.trim()}>
        {enter.isPending ? "অপেক্ষা করুন…" : "প্রবেশ করুন"}
      </Button>
    </form>
  );
}

function PhoneField({ value, onChange }: { value: string; onChange: (event: { target: { value: string } }) => void }) {
  return (
    <Field label="মোবাইল নম্বর">
      <input
        className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required
        placeholder="01XXXXXXXXX" value={value} onChange={onChange}
      />
    </Field>
  );
}

function Problem({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-[10px] bg-sun-deep/10 px-4 py-3 text-sun-deep">
      {errorMessage(error)}
    </p>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {hint && <span className="ml-2 text-sm text-ink-2">{hint}</span>}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}
