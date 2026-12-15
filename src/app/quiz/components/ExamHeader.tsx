import { RollingDigits } from "@/components/shared/RollingDigits";
import { SunTimer } from "@/components/shared/SunTimer";
import type { Enforcement } from "@/types/quiz";
import { bn } from "@/utils/bn";
import { cn } from "@/utils/cn";

interface Props {
  remaining: number | null;
  total: number;
  exits: number;
  maxExits: number;
  enforcement: Enforcement;
  offline: boolean;
}

const two = (n: number) => String(n).padStart(2, "0");

/** Stays on screen for the whole exam. Green field and red disc, swapped for the last minute. */
export function ExamHeader({ remaining, total, exits, maxExits, enforcement, offline }: Props) {
  const seconds = remaining === null ? null : Math.max(0, Math.ceil(remaining));
  const urgent = seconds !== null && seconds <= 60;

  return (
    <header className={cn("sticky top-0 z-10 text-white transition-colors duration-300", urgent ? "bg-sun-deep" : "bg-flag")}>
      <div className="mx-auto flex max-w-[760px] items-center justify-between gap-4 px-5 py-2.5">
        <div className="min-w-0 text-sm leading-snug">
          <p className={cn("text-base font-semibold", !urgent && "hidden sm:block")}>{urgent ? "শেষ মিনিট" : "বিজয় দিবস অলিম্পিয়াড"}</p>
          <p className="text-white/85" aria-live="polite">
            {offline
              ? "সংযোগ নেই, উত্তর ফোনে রাখা হচ্ছে"
              : exits > 0
                ? `পাতা ছেড়েছেন ${bn(exits)}${enforcement === "submit" ? `/${bn(maxExits)}` : ""} বার`
                : "উত্তর সংরক্ষিত হচ্ছে"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3" role="timer" aria-label="বাকি সময়">
          <div className="text-[40px] leading-[1.2]">
            {seconds === null ? (
              <span>––:––</span>
            ) : (
              <RollingDigits value={`${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`} />
            )}
          </div>
          <SunTimer left={remaining === null ? 1 : remaining / total} className={cn("size-12", urgent ? "text-white" : "text-[#ff5468]")} />
        </div>
      </div>
    </header>
  );
}
