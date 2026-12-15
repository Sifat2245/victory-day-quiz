import type { CSSProperties } from "react";
import { MAP_OF_1971 } from "./mapOf1971";
import { SplashScript } from "./SplashScript";

const DATES = [
  "৭ মার্চ", "২৬ মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "১৬ ডিসেম্বর",
];

/** Opening: the disc of the flag, the map it carried in 1971, and the months from 7 March to 16 December. */
export function Splash() {
  return (
    <>
      <div id="splash" aria-hidden="true">
        <div className="splash-cover" />
        <div className="splash-rings">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ animationDelay: `${i * 220}ms` }} />
          ))}
        </div>
        <div id="splash-disc" suppressHydrationWarning>
          <svg viewBox="250 100 400 400">
            <circle cx="450" cy="300" r="200" />
            <path d={MAP_OF_1971} pathLength={1} />
            {/* Narayanganj, where the rings spread from */}
            <circle className="splash-city" cx="457" cy="303" r="8" />
          </svg>
        </div>
        <div className="splash-text">
          <div className="splash-dates">
            <ul style={{ "--steps": DATES.length - 1 } as CSSProperties}>
              {DATES.map((date) => (
                <li key={date}>{date}</li>
              ))}
            </ul>
          </div>
          <p>১৯৭১</p>
        </div>
      </div>
      <SplashScript />
    </>
  );
}
