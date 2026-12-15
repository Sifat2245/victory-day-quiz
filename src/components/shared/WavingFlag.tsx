"use client";

import { useEffect, useRef } from "react";

/** The flag of 1971. Redraws it column by column along a travelling wave. The canvas is 12:9 so the wave has room around a 10:6 flag. */
export function WavingFlag({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cloth = document.createElement("canvas");
    const image = new Image(1000, 600);
    let frame = 0;
    let visible = false;

    const paintCloth = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      cloth.width = Math.max(1, Math.round((canvas.width * 10) / 12));
      cloth.height = Math.max(1, Math.round(cloth.width * 0.6));
      cloth.getContext("2d")!.drawImage(image, 0, 0, cloth.width, cloth.height);
    };

    const draw = (time: number) => {
      const { width, height } = canvas;
      const t = time / 1000;
      const columns = cloth.width;
      const swing = height * 0.085;
      const top = (height - cloth.height) / 2;
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < columns; i++) {
        const far = i / columns; // 0 at the pole, 1 at the free end
        const phase = far * 8.5 - t * 4.2;
        const give = Math.min(1, far * 1.6);
        const lift = (Math.sin(phase) + 0.35 * Math.sin(phase * 1.9 + 1)) * swing * give;
        const slope = Math.cos(phase) * give;
        const y = top + lift + far * height * 0.03;
        context.drawImage(cloth, i, 0, 1, cloth.height, i, y, 1.5, cloth.height);
        context.fillStyle = slope > 0 ? `rgb(0 0 0 / ${slope * 0.26})` : `rgb(255 255 255 / ${-slope * 0.12})`;
        context.fillRect(i, y, 1, cloth.height);
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };

    const resize = () => {
      if (!canvas.clientWidth) return;
      paintCloth();
      draw(performance.now());
    };
    const resizing = new ResizeObserver(resize);
    const watching = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });

    image.onload = () => {
      resizing.observe(canvas);
      watching.observe(canvas);
    };
    image.src = "/images/flag-1971.svg";

    return () => {
      image.onload = null;
      visible = false;
      cancelAnimationFrame(frame);
      resizing.disconnect();
      watching.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
