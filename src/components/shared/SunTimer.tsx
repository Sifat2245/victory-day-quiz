import { cn } from "@/utils/cn";

const R = 25;
const LENGTH = 2 * Math.PI * R;

/** The flag's disc as a clock: it empties clockwise as the time runs out. */
export function SunTimer({ left, className }: { left: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={cn("-rotate-90", className)} aria-hidden="true">
      <circle cx="50" cy="50" r="48.5" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="3" />
      {/* a stroke as thick as the radius fills the whole disc, so its dash length is a pie slice */}
      <circle
        cx="50" cy="50" r={R * 0.84} fill="none" stroke="currentColor" strokeWidth={R * 1.68}
        strokeDasharray={`${LENGTH * 0.84 * Math.min(1, Math.max(0, left))} ${LENGTH}`}
        className="[transition:stroke-dasharray_250ms_linear]"
      />
    </svg>
  );
}

const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** Sixty ticks around the edge, one for each second of the current minute. */
export function SecondRing({ seconds, className }: { seconds: number; className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true">
      {TICKS.map((i) => (
        <line
          key={i} x1="0" x2="0" y1={i % 5 ? -92 : -88} y2="-98" transform={`rotate(${i * 6})`}
          stroke="currentColor" strokeWidth={i % 5 ? 1.6 : 2.6} strokeLinecap="round"
          className="transition-opacity duration-300" opacity={i < seconds ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}
