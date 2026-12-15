import { Brand } from "@/components/shared/Brand";
import { buttonClass } from "@/components/common/Button";
import { Countdown } from "./Countdown";
import { EnterLink } from "./EnterLink";
import { HeroScene } from "./HeroScene";

const LINKS = [
  ["#quiz", "কুইজ"],
  ["#history", "ইতিহাস"],
  ["#boktaboli", "বক্তাবলী"],
  ["#rules", "নিয়ম"],
];

export function Hero() {
  return (
    <header className="relative isolate flex min-h-svh flex-col overflow-hidden bg-flag text-white">
      <HeroScene />

      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-5 pt-5 sm:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 sm:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="hover:underline hover:underline-offset-4">
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-5 pb-[94vw] pt-10 sm:px-8 sm:pb-[70vw] lg:justify-center lg:pb-16 lg:pt-8">
        <div className="max-w-[560px]">
          <h1 className="rise text-[clamp(52px,14.5vw,72px)] leading-[1.12] lg:text-[clamp(72px,7.4vw,108px)]">
            বিজয় দিবস
            <br />
            অলিম্পিয়াড
          </h1>
          <p className="rise mt-4 max-w-[440px] text-xl leading-relaxed text-white/90">
            মুক্তিযুদ্ধ ও বাংলাদেশের ইতিহাস নিয়ে অনলাইন কুইজ। ২৫টি প্রশ্ন, সময় ১৫ মিনিট।
          </p>
          <Countdown />
          <div className="mt-6 flex flex-wrap gap-3">
            <EnterLink variant="light" />
            <a href="#history" className={buttonClass("ghostLight")}>
              ১৯৭১-এর গল্প
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
