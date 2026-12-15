import { bn } from "@/utils/bn";
import { cn } from "@/utils/cn";
import { JamdaniMotif } from "./JamdaniMotif";

interface Props {
  total: number;
  filled: (index: number) => boolean;
  current?: number;
  onSelect?: (index: number) => void;
}

/** A jamdani border that gets one motif per answered question. */
export function WeaveProgress({ total, filled, current, onSelect }: Props) {
  return (
    <ol className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-y-1 sm:grid-cols-[repeat(25,minmax(0,1fr))]">
      {Array.from({ length: total }, (_, index) => {
        const done = filled(index);
        const motif = (
          <span
            className={cn(
              "flex justify-center border-b-2 pb-1.5 pt-1",
              index === current ? "border-sun-deep" : "border-transparent",
            )}
          >
            <JamdaniMotif
              className={cn("w-[min(100%,20px)] transition-colors duration-300", done ? "text-sun-deep" : "text-ink/20")}
            />
          </span>
        );
        return (
          <li key={index}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-label={`প্রশ্ন ${bn(index + 1)}, ${done ? "উত্তর দেওয়া হয়েছে" : "উত্তর বাকি"}`}
                aria-current={index === current ? "step" : undefined}
                className="block w-full rounded hover:bg-ink/5"
              >
                {motif}
              </button>
            ) : (
              motif
            )}
          </li>
        );
      })}
    </ol>
  );
}
