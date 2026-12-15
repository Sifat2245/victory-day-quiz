"use client";

import { useState } from "react";
import { bn } from "@/utils/bn";
import { cn } from "@/utils/cn";

/** Bangla digits that roll over like a counter. Anything that is not a digit, such as ":", stays still. */
export function RollingDigits({ value, className }: { value: string; className?: string }) {
  return (
    // Bangla digits sit high in their line, so the row is nudged down to look centred.
    <span className={cn("relative top-[0.1em] inline-flex align-top leading-[1.2]", className)}>
      <span className="sr-only">{bn(value)}</span>
      {[...value].map((character, index) => (
        // Counted from the right, so the seconds keep their place when a digit is added in front.
        <Digit key={value.length - index} character={character} />
      ))}
    </span>
  );
}

function Digit({ character }: { character: string }) {
  const [pair, setPair] = useState({ now: character, before: "" });
  if (pair.now !== character) setPair({ now: character, before: pair.now });

  if (!/\d/.test(character))
    return (
      <span aria-hidden="true" className="px-[0.06em]">
        {character}
      </span>
    );

  return (
    <span aria-hidden="true" className="relative inline-block h-[1.2em] w-[0.62em] overflow-y-clip text-center leading-[1.2]">
      <span key={pair.now} className={cn("absolute inset-0", pair.before && "digit-in")}>
        {bn(pair.now)}
      </span>
      {pair.before && (
        <span key={`${pair.now}-out`} className="digit-out absolute inset-0">
          {bn(pair.before)}
        </span>
      )}
    </span>
  );
}
