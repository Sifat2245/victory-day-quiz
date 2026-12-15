import { JamdaniMotif } from "@/components/shared/JamdaniMotif";
import { VideoCard } from "./VideoCard";

const MARTYRS = 139;

export function Boktaboli() {
  return (
    <section id="boktaboli" className="bg-field text-white">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[440px_1fr] lg:items-center lg:gap-20 lg:py-28">
        <div>
          <h2 className="text-[34px] lg:text-[46px]">বক্তাবলীর ১৩৯ জন</h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-white/85">
            <p>
              ২৯ নভেম্বর ১৯৭১। বিজয়ের মাত্র ১৭ দিন আগে পাকিস্তানি বাহিনী ঘিরে ফেলে নারায়ণগঞ্জের ধলেশ্বরী পাড়ের
              বক্তাবলী। ২২টি গ্রাম পুড়িয়ে দেওয়া হয়, শহীদ হন ১৩৯ জন।
            </p>
            <p>এখানে প্রতিটি নকশা তাঁদের একজনের স্মরণে। নকশাগুলো জামদানির, শীতলক্ষ্যা পাড়ের তাঁতিদের হাতের কাজ।</p>
          </div>
          <div className="mt-7">
            <VideoCard
              id="nySkZNqmpx8" title="বক্তাবলী গণহত্যা, স্থানীয়দের স্মৃতিতে" source="সময় টিভি, ফিরে যাই একাত্তর" length="16:08"
            />
          </div>
        </div>
        <div
          role="img"
          aria-label="১৩৯টি জামদানি নকশা, প্রত্যেক শহীদের জন্য একটি"
          className="flex flex-wrap gap-x-[2.1%] gap-y-3 text-sun"
        >
          {Array.from({ length: MARTYRS }, (_, i) => (
            <JamdaniMotif key={i} className="w-[6.9%] sm:w-[5%]" />
          ))}
        </div>
      </div>
    </section>
  );
}
