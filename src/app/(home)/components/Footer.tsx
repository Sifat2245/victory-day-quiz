import Image from "next/image";
import type { ReactNode } from "react";

const PLAY_STORE = "https://play.google.com/store/apps/details?id=com.ournarayangonj.ournarayangonj&hl=bn";
const FACEBOOK = "https://www.facebook.com/ournarayanganjapp";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const LICENSE = "https://creativecommons.org/licenses/";

// what, who, file page on Wikimedia Commons, licence
const PHOTOS: [string, string, string, string, string?][] = [
  ["জাতীয় স্মৃতিসৌধ", "Nasir Khan Saikat", "জাতীয়_স্মৃতি_সৌধ_-_The_National_Martyrs'_Monument_of_Bangladesh.jpg", "CC BY-SA 2.0", "by-sa/2.0/"],
  ["৭ মার্চ", "Press Information Department", "Bangabandhu_Sheikh_Mujibur_Rahman_delivering_March_7th_speech_at_Ramna_Racecourse_Maidan_Dhaka_East_Pakistan_1971-03-07_(PID-h0046).jpg", "Public domain"],
  ["জগন্নাথ হল", "Pritam Saha", "Martyr's_Grave_In_Front_of_Jagannath_Hall_(DU).JPG", "CC BY-SA 4.0", "by-sa/4.0/"],
  ["শরণার্থী শিবির", "ETH-Bibliothek Zürich", "Com_L20-0933-0006-0001.jpg", "CC BY-SA 4.0", "by-sa/4.0/"],
  ["অপরাজেয় বাংলা", "Nurunnaby Chowdhury (Hasive)", "Aparajeyo_Bangla_statue,_University_of_Dhaka_(1).jpg", "CC BY-SA 4.0", "by-sa/4.0/"],
  ["বুদ্ধিজীবী স্মৃতিসৌধ", "Muhammad Nazmul Hasan", "Rayer_Bazar_Martyred_Intellectuals_Monument_1.jpg", "CC BY-SA 3.0", "by-sa/3.0/"],
  ["আত্মসমর্পণ", "Indian Navy", "1971_Instrument_of_Surrender_WaPo.jpg", "GODL-India"],
];

function Out({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8 lg:pt-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Image src="/brand/logo.png" alt="" width={96} height={96} className="size-24" />
            <div>
              <p className="text-[28px] font-semibold leading-tight">Our Narayanganj</p>
              <p className="mt-1 max-w-[460px] text-white/80">
                অ্যাম্বুলেন্স, হাসপাতাল, ডাক্তার আর রক্তদাতা। নারায়ণগঞ্জের জরুরি যোগাযোগের তথ্য এক অ্যাপে।
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Out href={PLAY_STORE} className="rounded-lg transition-opacity duration-150 hover:opacity-85">
              <Image src="/brand/google-play-bn.png" alt="Google Play থেকে Our Narayanganj অ্যাপ ইনস্টল করুন" width={188} height={56} className="h-14 w-auto" />
            </Out>
            <Out
              href={FACEBOOK}
              className="inline-flex h-14 items-center gap-3 rounded-lg border border-white/30 px-5 font-semibold transition-colors duration-150 hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
                <circle cx="12" cy="12" r="12" fill="#1877f2" />
                <path
                  fill="#fff"
                  d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.87 1.96-1.87h1.51V4.92s-1.37-.23-2.69-.23c-2.74 0-4.53 1.66-4.53 4.67V12H7.08v3.47h3.04v8.38a12.1 12.1 0 0 0 3.75 0v-8.38z"
                />
              </svg>
              ফেসবুক পেজ
            </Out>
          </div>
        </div>

        <div className="mt-14 border-t border-white/15 py-6 text-sm text-white/70">
          <details>
            <summary className="inline-block rounded underline-offset-4 hover:underline">ছবির কৃতজ্ঞতা</summary>
            <ul className="mt-3 grid gap-x-10 gap-y-1.5 sm:grid-cols-2">
              {PHOTOS.map(([what, who, file, license, path]) => (
                <li key={what}>
                  {what}:{" "}
                  <Out href={COMMONS + encodeURIComponent(file)} className="underline underline-offset-4 hover:text-white">
                    {who}
                  </Out>
                  ,{" "}
                  {path ? (
                    <Out href={LICENSE + path} className="underline underline-offset-4 hover:text-white">
                      {license}
                    </Out>
                  ) : (
                    license
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3">Wikimedia Commons থেকে নেওয়া। ছবিগুলো সাদাকালো করা হয়েছে, আকারে ছাঁটা।</p>
          </details>
        </div>
      </div>
    </footer>
  );
}
