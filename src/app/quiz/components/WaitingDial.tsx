import { RollingDigits } from "@/components/shared/RollingDigits";
import { SecondRing } from "@/components/shared/SunTimer";

const two = (n: number) => String(n).padStart(2, "0");

export function WaitingDial({ secondsLeft }: { secondsLeft: number }) {
  const total = Math.max(0, Math.ceil(secondsLeft));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = total % 60;
  return (
    <div className="relative mx-auto mt-6 grid aspect-square w-full max-w-[320px] place-items-center text-flag" role="timer">
      <SecondRing seconds={seconds} className="absolute inset-0" />
      <div className="grid size-[78%] place-content-center justify-items-center rounded-full bg-flag text-white">
        <RollingDigits value={hours ? `${two(hours)}:${two(minutes)}` : `${two(minutes)}:${two(seconds)}`} className="text-[68px]" />
        <span className="text-white/80">{hours ? "ঘণ্টা ও মিনিট বাকি" : "মিনিট ও সেকেন্ড বাকি"}</span>
      </div>
    </div>
  );
}
