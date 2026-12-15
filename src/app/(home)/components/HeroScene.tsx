import Image from "next/image";

// x, y, size and wing-beat delay of each bird in the flock
const FLOCK = [
  [0, 30, 1, 0],
  [34, 14, 0.8, 0.3],
  [40, 48, 0.85, 0.5],
  [72, 4, 0.7, 0.15],
  [78, 60, 0.7, 0.65],
  [112, 22, 0.6, 0.4],
  [126, 66, 0.55, 0.2],
];

function Birds({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 150 80" className={className} fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      {FLOCK.map(([x, y, size, delay]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <path d="M0 8Q6 0 11 8Q16 0 22 8" className="wing" style={{ animationDelay: `-${delay}s` }} />
        </g>
      ))}
    </svg>
  );
}

/**
 * The flag as a two-ink poster: the sun comes up behind the National Martyrs' Memorial, which is overprinted on it.
 * Everything the photo multiplies with has to live inside this stage.
 */
export function HeroScene() {
  return (
    <div className="pointer-events-none absolute bottom-0 left-1/2 -z-10 aspect-[1920/1080] w-[172vw] -translate-x-1/2 sm:w-[130vw] lg:left-auto lg:right-[-22vw] lg:w-[max(112vw,172svh)] lg:translate-x-0">
      {/* poster rays, centred on the sun and large enough to cover the whole hero */}
      <div className="absolute left-[49.6%] top-[39%] size-[260vmax] -translate-x-1/2 -translate-y-1/2 bg-flag bg-[repeating-conic-gradient(from_4deg,#00624a_0_8deg,#006a4e_8deg_16deg)]" />
      <div id="sun" className="absolute left-[49.6%] top-[39%] aspect-square w-[36%] -translate-x-1/2 -translate-y-1/2 lg:w-[38%]">
        <div className="sunrise size-full rounded-full bg-sun" />
      </div>
      <Birds className="flock absolute left-[-16%] top-[30%] w-[14%]" />
      <Birds className="flock flock-late absolute left-[-16%] top-[22%] w-[9%]" />
      <Image
        src="/images/memorial.webp"
        alt="সাভারের জাতীয় স্মৃতিসৌধ"
        fill
        priority
        sizes="(min-width: 1024px) 112vw, 172vw"
        className="mix-blend-multiply [clip-path:inset(4px_0_0_0)] lg:[mask-image:linear-gradient(to_right,transparent_16%,black_40%)]"
      />
    </div>
  );
}
