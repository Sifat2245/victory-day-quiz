"use client";

import { useQuizSettings } from "@/hooks/api/useQuiz";
import { bn, bnTime } from "@/utils/bn";
import { EnterLink } from "./EnterLink";

export function Rules() {
  const { opensAt, durationSec, maxExits, enforcement } = useQuizSettings();
  const minutes = bn(Math.round(durationSec / 60));

  const steps = [
    ["রেজিস্ট্রেশন", `${bnTime(opensAt)} বাজলে এই পাতায় রেজিস্ট্রেশনের বোতাম আসবে। নাম, মোবাইল নম্বর ও Gmail দিন। একজন একবারই অংশ নিতে পারবেন।`],
    ["শুরু", `রেজিস্ট্রেশনের পরই “শুরু করুন” চাপতে পারবেন। চাপলেই আপনার ${minutes} মিনিট চলতে শুরু করবে।`],
    ["উত্তর", "আগে-পরে যাওয়া যাবে, উত্তর বদলানো যাবে। প্রতিটি উত্তর সঙ্গে সঙ্গে সংরক্ষিত হয়।"],
    ["জমা", `${minutes} মিনিট শেষ হলে পরীক্ষা নিজে থেকেই জমা হবে।`],
    ["ফলাফল", "আয়োজকরা সব খাতা দেখে ফলাফল প্রকাশ করলে এই সাইটেই আপনার নম্বর দেখতে পাবেন।"],
  ];

  const honesty = [
    "অন্য ট্যাব বা অ্যাপে গেলে, স্ক্রিন ভাগ করলে, কপি বা স্ক্রিনশটের চেষ্টা করলে সময়সহ রেকর্ড হয়।",
    enforcement === "submit"
      ? `পরীক্ষার পাতা ${bn(maxExits)} বার ছাড়লে পরীক্ষা তখনই জমা হয়ে যাবে।`
      : "পাতা ছাড়ার রেকর্ড দেখে আয়োজকরা ফলাফল বাতিল করতে পারেন।",
    "প্রশ্ন ও উত্তরের ক্রম সবার জন্য আলাদা।",
    "শুরুর আগে ফোনের নোটিফিকেশন বন্ধ রাখুন এবং চার্জ দেখে নিন।",
  ];

  return (
    <section id="rules" className="scroll-mt-4">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-[34px] lg:text-[46px]">যেভাবে অংশ নেবেন</h2>
            <ol className="mt-8 space-y-6">
              {steps.map(([title, text], index) => (
                <li key={title} className="grid grid-cols-[32px_1fr] gap-x-3">
                  <span className="text-2xl font-semibold leading-8 text-sun-deep">{bn(index + 1)}</span>
                  <div>
                    <h3 className="text-xl font-semibold leading-8">{title}</h3>
                    <p className="text-ink-2">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-[34px] lg:text-[46px]">সততার নিয়ম</h2>
            <p className="mt-4 text-lg text-ink-2">Google বা AI নয়, নিজের জানা থেকে উত্তর দিন।</p>
            <ul className="mt-6 border-t border-line">
              {honesty.map((rule) => (
                <li key={rule} className="border-b border-line py-4">
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the card is the flag: a green field with the red disc */}
        <div className="relative mt-20 overflow-hidden rounded-2xl bg-flag text-white">
          <div className="absolute -bottom-24 -right-20 grid size-[280px] place-items-center rounded-full bg-sun sm:size-[320px] lg:bottom-auto lg:right-14 lg:top-1/2 lg:size-[260px] lg:-translate-y-1/2">
            <p className="-translate-x-6 -translate-y-12 text-center lg:translate-x-0 lg:translate-y-0">
              <span className="block text-xl font-semibold leading-tight">প্রথম</span>
              <span className="block text-[96px] leading-[1.05]">৫</span>
              <span className="block text-xl font-semibold leading-tight">জন</span>
            </p>
          </div>
          <div className="relative p-6 pb-[220px] sm:p-12 sm:pb-[220px] lg:min-h-[320px] lg:pb-12 lg:pr-[380px]">
            <div>
              <h2 className="text-[28px] lg:text-[36px]">সবার জন্য সার্টিফিকেট</h2>
              <p className="mt-2 max-w-[560px] text-lg text-white/85">
                মেধাতালিকার প্রথম ৫ জন পাবেন বিশেষ সার্টিফিকেট, বাকি সবাই Participation Certificate। সমান নম্বর হলে যিনি কম
                সময়ে শেষ করেছেন তিনি এগিয়ে থাকবেন।
              </p>
            </div>
            <EnterLink variant="light" className="mt-7" />
          </div>
        </div>
      </div>
    </section>
  );
}
