"use client";

import { RollingDigits } from "@/components/shared/RollingDigits";
import { useQuizPhase } from "@/hooks/useQuizPhase";
import { bn } from "@/utils/bn";
import { cn } from "@/utils/cn";

const two = (n: number) => String(n).padStart(2, "0");

/** Counts down to the start. Once the exam opens there is nothing left to count, so one line of text takes its place. */
export function Countdown() {
  const { phase, secondsLeft, data } = useQuizPhase();

  if (phase === "closed") return <p className="mt-8 text-2xl">এবারের পরীক্ষা শেষ হয়েছে</p>;
  if (phase === "open" && data) {
    const seatsLeft = Math.max(0, data.settings.seatLimit - data.seatsTaken);
    return (
      <div className="mt-8">
        <p className="text-2xl">পরীক্ষা চলছে</p>
        <p className="mt-1 text-lg text-white/85">
          {seatsLeft ? `${bn(seatsLeft)} আসন বাকি` : "সব আসন পূর্ণ হয়ে গেছে"}
        </p>
      </div>
    );
  }

  const total = Math.max(0, Math.ceil(secondsLeft));
  const days = Math.floor(total / 86400);
  const units: [string, string][] = [
    [two(Math.floor(total / 3600) - days * 24), "ঘণ্টা"],
    [two(Math.floor(total / 60) % 60), "মিনিট"],
    [two(total % 60), "সেকেন্ড"],
  ];
  if (days) units.unshift([String(days), "দিন"]);

  return (
    // keeps its place while the start time is loading
    <div className={cn("mt-8", phase === "loading" && "invisible")}>
      <p className="text-lg text-white/85">রেজিস্ট্রেশন ও পরীক্ষা শুরু হতে বাকি</p>
      <div className="mt-2 flex gap-7 sm:gap-10" role="timer">
        {units.map(([value, unit]) => (
          <div key={unit}>
            <RollingDigits value={value} className="text-[clamp(56px,17vw,76px)]" />
            <div className="mt-1 text-white/85">{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
