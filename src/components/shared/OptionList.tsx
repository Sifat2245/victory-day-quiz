import { cn } from "@/utils/cn";

export const LETTERS = ["ক", "খ", "গ", "ঘ"];

interface Props {
  name: string;
  options: string[];
  value: number | null;
  onChange: (index: number) => void;
}

export function OptionList({ name, options, value, onChange }: Props) {
  return (
    <div role="radiogroup" className="grid gap-2.5">
      {options.map((option, index) => {
        const selected = value === index;
        return (
          <label
            key={index}
            className={cn(
              "flex min-h-14 items-center gap-4 rounded-[10px] border px-4 py-3 text-lg leading-snug transition-colors duration-150",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-flag",
              selected ? "border-flag bg-flag text-white" : "border-ink/20 bg-sheet hover:border-flag hover:bg-flag/5",
            )}
          >
            <input type="radio" name={name} checked={selected} onChange={() => onChange(index)} className="sr-only" />
            <span className={cn("w-5 shrink-0 text-center font-semibold", selected ? "text-white" : "text-flag")}>
              {LETTERS[index]}
            </span>
            <span>{option}</span>
          </label>
        );
      })}
    </div>
  );
}
