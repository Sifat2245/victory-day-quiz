"use client";

import { TOTAL_QUESTIONS } from "@/config/event";
import { useQuizSettings } from "@/hooks/api/useQuiz";
import { bn, bnDate, bnTime } from "@/utils/bn";
import { EnterLink } from "./EnterLink";

const TOPICS = [
  ["যুদ্ধদিনের সরকার", "দেশের প্রথম সরকার ও তার মানুষেরা"],
  ["সেক্টর ও বাহিনী", "কে কোথায়, কার নেতৃত্বে লড়েছেন"],
  ["বীরত্বের খেতাব", "বীরশ্রেষ্ঠ থেকে বিদেশি বন্ধু"],
  ["গণহত্যা ও প্রতিরোধ", "২৫ মার্চের রাত থেকে ডিসেম্বর"],
  ["বিশ্বের চোখে", "স্বীকৃতি, জাতিসংঘ ও গানের মঞ্চ"],
  ["বিজয় ও তারপর", "আত্মসমর্পণ, পতাকা ও সংবিধান"],
];

export function QuizIntro() {
  const settings = useQuizSettings();
  const numbers = [
    [bn(TOTAL_QUESTIONS), "বহুনির্বাচনি প্রশ্ন"],
    [bn(Math.round(settings.durationSec / 60)), "মিনিট সময়"],
    [bn(settings.seatLimit), "জনের আসন"],
  ];

  return (
    <section id="quiz" className="scroll-mt-4">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 className="text-[34px] lg:text-[52px]">নিজের ইতিহাস <span className="text-ink-3">কতটা জানেন?</span></h2>
            <p className="mt-4 max-w-[480px] text-lg text-ink-2">
              {bnDate(settings.opensAt)}, {bnTime(settings.opensAt)}। নারায়ণগঞ্জের মানুষের জন্য Our Narayanganj-এর আয়োজন।
              যেখানেই থাকুন, নিজের ফোন থেকেই অংশ নিন।
            </p>
            <dl className="mt-10 flex gap-8 sm:gap-12">
              {numbers.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="max-w-[90px] leading-snug text-ink-2 sm:max-w-none">{label}</dt>
                  <dd className="text-[64px] leading-[1.15] text-flag sm:text-[84px]">{value}</dd>
                </div>
              ))}
            </dl>
            <EnterLink className="mt-10" />
          </div>
          <div>
            <h3 className="text-xl font-semibold">যেসব বিষয় থেকে প্রশ্ন আসবে</h3>
            <ul className="mt-4 border-t border-line">
              {TOPICS.map(([title, text]) => (
                <li key={title} className="border-b border-line py-3.5 sm:grid sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-4">
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="text-ink-2">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
