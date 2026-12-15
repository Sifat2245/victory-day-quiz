import { bn, bnDate } from "@/utils/bn";
import { COLOR, createPen, drawBrand, drawScene, loadImage, MARGIN, WIDTH } from "./canvas";

const HEIGHT = 1350;
const PANEL = 968;
const ORDINAL = ["১ম", "২য়", "৩য়", "৪র্থ", "৫ম"];

export interface PosterInput {
  name: string;
  total: number;
  answered: number;
  timeTakenSec: number;
  submittedAt: string;
  /** left out until the results are released, or when the participant prefers not to show it */
  marks?: { score: number; rank: number };
}

/** 4:5, the tallest picture Facebook and Instagram show whole in the feed. */
export async function participantPoster({ name, total, answered, timeTakenSec, submittedAt, marks }: PosterInput) {
  const clock = `${Math.floor(timeTakenSec / 60)}:${String(timeTakenSec % 60).padStart(2, "0")}`;
  const figures: [string, string][] = [
    marks ? [`${marks.score}/${total}`, "নম্বর পেয়েছি"] : [`${answered}/${total}`, "প্রশ্নের উত্তর দিয়েছি"],
    [clock, "মিনিটে শেষ করেছি"],
  ];
  if (marks && marks.rank <= ORDINAL.length) figures.unshift([ORDINAL[marks.rank - 1], "মেধাতালিকায়"]);

  const [pen, photo, logo] = await Promise.all([
    createPen(HEIGHT, `${name}বিজয় দিবস অলিম্পিয়াড${figures.flat().join("")}`),
    loadImage("/images/memorial.webp"),
    loadImage("/brand/logo.png"),
  ]);
  const { c, text, toBlob } = pen;

  drawScene(pen, photo, { x: 716, y: 604, size: 640 }, PANEL);
  drawBrand(pen, logo, 60);
  text(bnDate(submittedAt), WIDTH - MARGIN, 105, 30, { align: "right" });
  text("বিজয় দিবস", MARGIN - 4, 290, 118);
  text("অলিম্পিয়াড", MARGIN - 4, 420, 118);

  c.fillStyle = COLOR.field;
  c.fillRect(0, PANEL, WIDTH, HEIGHT - PANEL);
  text(name, MARGIN, PANEL + 92, 68, { weight: 500, max: WIDTH - MARGIN * 2 });
  text("মুক্তিযুদ্ধ ও বাংলাদেশের ইতিহাসের কুইজে অংশ নিয়েছি", MARGIN, PANEL + 148, 32, { color: "rgb(255 255 255 / 0.85)" });

  c.fillStyle = "rgb(255 255 255 / 0.2)";
  c.fillRect(MARGIN, PANEL + 188, WIDTH - MARGIN * 2, 2);
  const column = (WIDTH - MARGIN * 2) / figures.length;
  figures.forEach(([value, label], index) => {
    const x = MARGIN + column * index;
    text(bn(value), x, PANEL + 280, 80, { color: index === 0 ? COLOR.gold : "white" });
    text(label, x, PANEL + 330, 28, { color: "rgb(255 255 255 / 0.85)", max: column - 20 });
  });
  return toBlob();
}
