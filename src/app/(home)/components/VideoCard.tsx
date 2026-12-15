"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { bn } from "@/utils/bn";

export interface Video {
  id: string;
  title: string;
  source: string;
  length: string;
}

/** Nothing loads from the YouTube player until someone presses play. */
export function VideoCard({ id, title, source, length }: Video) {
  const [playing, setPlaying] = useState(false);

  if (playing)
    return (
      <div className="overflow-hidden rounded-xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          className="aspect-video w-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
        <a
          href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener"
          className="block px-4 py-3 text-white/85 underline underline-offset-4 hover:text-white"
        >
          YouTube-এ দেখুন
        </a>
      </div>
    );

  return (
    <button
      type="button" onClick={() => setPlaying(true)}
      className="group grid w-full grid-cols-[128px_1fr] items-center gap-4 rounded-xl bg-white/[0.07] p-2.5 text-left transition-colors duration-150 hover:bg-white/[0.12] sm:grid-cols-[168px_1fr]"
    >
      <span className="relative block aspect-video overflow-hidden rounded-md bg-black">
        <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill unoptimized className="object-cover" />
        <span className="absolute inset-0 grid place-items-center bg-black/25">
          <span className="grid size-10 place-items-center rounded-full bg-white text-ink">
            <Play className="size-4 translate-x-px fill-current" strokeWidth={1.5} aria-hidden="true" />
          </span>
        </span>
      </span>
      <span>
        <span className="block font-semibold leading-snug">{title}</span>
        <span className="mt-1 block text-sm text-white/70">
          {source}, {bn(length)}
        </span>
      </span>
    </button>
  );
}
