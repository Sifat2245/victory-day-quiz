"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { WavingFlag } from "@/components/shared/WavingFlag";
import { cn } from "@/utils/cn";
import { CHAPTERS, type Chapter } from "./story";
import { VideoCard } from "./VideoCard";

/** For each chapter, the chapter whose picture is on screen. */
const PICTURE_OF = CHAPTERS.map((_, i) => {
  while (!CHAPTERS[i].photo) i--;
  return i;
});

export function History() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    // A chapter is current while it crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(items.indexOf(entry.target))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="history" className="bg-ink text-white">
      <div className="mx-auto max-w-[1200px] px-5 pb-6 pt-20 sm:px-8 lg:pb-12 lg:pt-28">
        <h2 className="max-w-[720px] text-[38px] lg:text-[56px]">৭ মার্চ থেকে <span className="text-white/55">১৬ ডিসেম্বর</span></h2>
        <p className="mt-4 max-w-[560px] text-lg leading-relaxed text-white/80">
          একটি ভাষণ, একটি কালরাত, নয় মাসের যুদ্ধ আর এক বিকেলের বিজয়। ছবি ও ভিডিওতে ১৯৭১।
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-2">
        {/* Large screens: the picture stays while the story scrolls past it. */}
        <div className="hidden lg:block">
          <div className="sticky top-0 h-svh overflow-hidden">
            {CHAPTERS.map((chapter, i) =>
              chapter.photo ? (
                <div
                  key={chapter.day} aria-hidden={PICTURE_OF[active] !== i}
                  className={cn("absolute inset-0 transition-opacity duration-700 ease-out", PICTURE_OF[active] !== i && "opacity-0")}
                >
                  <Picture photo={chapter.photo} tall />
                </div>
              ) : null,
            )}
          </div>
        </div>

        <ol ref={list} className="lg:pb-[20svh]">
          {CHAPTERS.map((chapter, i) => (
            <li
              key={chapter.day}
              className={cn(
                "pt-12 transition-opacity duration-500 lg:flex lg:min-h-[78svh] lg:max-w-[640px] lg:flex-col lg:justify-center lg:py-12 lg:pl-16 lg:pr-8",
                active !== i && "lg:opacity-40 lg:focus-within:opacity-100",
              )}
            >
              {chapter.photo && (
                <div className="lg:hidden">
                  <Picture photo={chapter.photo} />
                </div>
              )}
              <div className="px-5 pt-5 sm:px-8 lg:p-0">
                <p className="text-[44px] leading-[1.2] text-sun sm:text-[52px] lg:text-[60px]">{chapter.day}</p>
                <h3 className="mt-1 text-[26px] font-semibold lg:text-[30px]">{chapter.title}</h3>
                <div className="mt-4 space-y-3 text-lg leading-relaxed text-white/85">
                  {chapter.text.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {chapter.videos.length > 0 && (
                  <div className="mt-6 space-y-3">
                    {chapter.videos.map((video) => (
                      <VideoCard key={video.id} {...video} />
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="h-20 lg:hidden" />
    </section>
  );
}

function Picture({ photo, tall = false }: { photo: NonNullable<Chapter["photo"]>; tall?: boolean }) {
  if (photo === "flag-1971")
    return (
      <figure className={cn("flex flex-col bg-field", tall && "h-full")}>
        <div className="grid flex-1 place-items-center px-8 py-6">
          <WavingFlag className="aspect-[12/9] w-full max-w-[560px]" />
        </div>
        <figcaption className="bg-ink px-5 py-3 text-sm text-white/75 sm:px-8">মুক্তিযুদ্ধের সময়কার পতাকা</figcaption>
      </figure>
    );

  return (
    <figure className={cn("flex flex-col", tall && "h-full")}>
      <div className={cn("relative", tall ? "flex-1" : "aspect-[4/3]")}>
        <Image
          src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover" style={{ objectPosition: photo.position }}
        />
      </div>
      <figcaption className="bg-ink px-5 py-3 text-sm text-white/75 sm:px-8">{photo.caption}</figcaption>
    </figure>
  );
}
