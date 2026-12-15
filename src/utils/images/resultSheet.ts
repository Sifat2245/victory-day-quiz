import { bn } from "@/utils/bn";
import { COLOR, createPen, drawBrand, drawScene, loadImage, MARGIN, WIDTH } from "./canvas";

export interface ResultRow {
  rank: number;
  name: string;
  score: number;
  timeTakenSec: number;
}

const SCENE = 372;
const TOP_ROW = 88;
const ROW = 66;
const PAPER = "#f3f6f2";
const INK = "#10231b";
const INK_2 = "#48584f";
const WINNERS = 5;
const DAY = "১৬ ডিসেম্বর ২০২৬";

/** The final list as one picture: the first five as a bar chart, everyone else in two columns. Names and marks only. */
export async function resultSheet(rows: ResultRow[], total: number) {
  const top = rows.slice(0, WINNERS);
  const rest = rows.slice(WINNERS);
  const lines = Math.ceil(rest.length / 2);
  const topStart = SCENE + 100;
  const restStart = topStart + top.length * TOP_ROW + 84;
  const height = Math.max(1080, (rest.length ? restStart + lines * ROW : topStart + top.length * TOP_ROW) + 96);

  const [pen, photo, logo] = await Promise.all([
    createPen(height, `${rows.map((r) => r.name).join("")}বিজয় দিবস অলিম্পিয়াড চূড়ান্ত ফলাফল`),
    loadImage("/images/memorial.webp"),
    loadImage("/brand/logo.png"),
  ]);
  const { c, text, toBlob } = pen;
  const right = WIDTH - MARGIN;
  const time = (sec: number) => bn(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`);
  const bar = (x: number, y: number, width: number, thickness: number, score: number, color: string) => {
    c.fillStyle = "rgb(16 35 27 / 0.1)";
    c.fillRect(x, y, width, thickness);
    c.fillStyle = color;
    c.fillRect(x, y, (width * Math.min(score, total)) / total, thickness);
  };

  c.fillStyle = PAPER;
  c.fillRect(0, 0, WIDTH, height);
  drawScene(pen, photo, { x: 850, y: 236, size: 330 }, SCENE);
  drawBrand(pen, logo, 52);
  text("চূড়ান্ত ফলাফল", MARGIN - 3, 232, 84);
  text("বিজয় দিবস অলিম্পিয়াড", MARGIN, 290, 34);
  text(`${DAY}, অংশগ্রহণকারী ${bn(rows.length)} জন`, MARGIN, 334, 26, { color: "rgb(255 255 255 / 0.85)" });

  text(top.length < WINNERS ? "মেধাতালিকা" : "মেধাতালিকার প্রথম ৫ জন", MARGIN, SCENE + 64, 28, { color: INK_2 });
  text(`নম্বর / ${bn(total)}`, right, SCENE + 64, 24, { color: INK_2, align: "right" });
  text("সময়", right - 150, SCENE + 64, 24, { color: INK_2, align: "right" });
  top.forEach((row, index) => {
    const y = topStart + index * TOP_ROW;
    text(bn(row.rank), MARGIN, y + 50, 56, { color: index === 0 ? COLOR.sun : COLOR.flag });
    text(row.name, MARGIN + 72, y + 36, 34, { color: INK, weight: 500, max: 560 });
    text(time(row.timeTakenSec), right - 150, y + 36, 28, { color: INK_2, align: "right" });
    text(bn(row.score), right, y + 37, 44, { color: INK, weight: 500, align: "right" });
    bar(MARGIN + 72, y + 54, right - MARGIN - 72, 10, row.score, index === 0 ? COLOR.sun : COLOR.flag);
  });

  if (rest.length) {
    text("অন্যান্য অংশগ্রহণকারী", MARGIN, restStart - 28, 28, { color: INK_2 });
    const gap = 56;
    const column = (WIDTH - MARGIN * 2 - gap) / 2;
    rest.forEach((row, index) => {
      const x = MARGIN + Math.floor(index / lines) * (column + gap);
      const y = restStart + (index % lines) * ROW;
      text(bn(row.rank), x, y + 30, 26, { color: COLOR.flag, weight: 500 });
      text(row.name, x + 48, y + 30, 26, { color: INK, max: column - 48 - 60 });
      text(bn(row.score), x + column, y + 30, 28, { color: INK, weight: 500, align: "right" });
      bar(x + 48, y + 43, column - 48, 5, row.score, COLOR.flag);
    });
  }

  text("সমান নম্বর হলে যিনি কম সময়ে শেষ করেছেন তিনি এগিয়ে আছেন। সবাইকে বিজয় দিবসের শুভেচ্ছা।", MARGIN, height - 42, 24, {
    color: INK_2, max: WIDTH - MARGIN * 2,
  });
  return toBlob();
}
