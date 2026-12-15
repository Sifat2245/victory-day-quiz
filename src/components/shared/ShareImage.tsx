"use client";

import { Download, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, buttonClass } from "@/components/common/Button";

interface Props {
  /** Must be stable between renders, the image is drawn again whenever it changes. */
  draw: () => Promise<Blob>;
  fileName: string;
  shareText: string;
  alt: string;
  labels: { drawing: string; failed: string; download: string; share: string };
}

/** Draws an image in the browser, shows it, and lets the person save it or send it to an app on their phone. */
export function ShareImage({ draw, fileName, shareText, alt, labels }: Props) {
  const [image, setImage] = useState<{ url: string; file: File } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let url = "";
    let current = true;
    draw().then(
      (blob) => {
        if (!current) return;
        url = URL.createObjectURL(blob);
        setImage({ url, file: new File([blob], fileName, { type: blob.type }) });
        setFailed(false);
      },
      (error) => {
        console.error(error);
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [draw, fileName]);

  if (failed) return <p role="alert" className="text-sun-deep">{labels.failed}</p>;
  if (!image) return <p role="status" className="grid aspect-[4/5] place-items-center rounded-xl bg-ink/5 text-ink-2">{labels.drawing}</p>;

  const canShare = typeof navigator.canShare === "function" && navigator.canShare({ files: [image.file] });
  // Closing the share menu without choosing an app also ends up here, and needs no message.
  const share = () => navigator.share({ files: [image.file], text: shareText }).catch(() => {});

  return (
    <div>
      {/* a plain img, so a long press can save it where downloads are blocked */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.url} alt={alt} className="h-auto w-full rounded-xl" />
      <div className="mt-4 flex flex-wrap gap-3">
        {canShare && (
          <Button className="flex-1" onClick={share}>
            <Share2 size={18} strokeWidth={1.75} aria-hidden="true" />
            {labels.share}
          </Button>
        )}
        <a href={image.url} download={fileName} className={buttonClass(canShare ? "outline" : "primary", "flex-1")}>
          <Download size={18} strokeWidth={1.75} aria-hidden="true" />
          {labels.download}
        </a>
      </div>
    </div>
  );
}
