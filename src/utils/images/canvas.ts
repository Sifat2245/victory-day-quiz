/** Shared pieces of the images people download: the flag scene from the home page, drawn on a canvas. */

export const COLOR = { flag: "#006a4e", ray: "#00624a", field: "#033527", sun: "#f42a41", gold: "#ffb21a" };
export const WIDTH = 1080;
export const MARGIN = 72;

export interface Pen {
  c: CanvasRenderingContext2D;
  /** Writes one line, shrinking it until it fits. Returns the width it took. */
  text: (value: string, x: number, y: number, size: number, options?: TextOptions) => number;
}

interface TextOptions {
  color?: string;
  weight?: 400 | 500;
  align?: CanvasTextAlign;
  max?: number;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

export async function createPen(height: number, words: string) {
  const family = getComputedStyle(document.body).fontFamily;
  // The web font arrives in pieces by script, so ask for the ones these words need. Digits are always needed.
  // Only the first family: the others are the device's own, and asking for one it lacks is an error.
  const webFont = family.split(",")[0];
  const pieces = [400, 500].map((weight) => document.fonts.load(`${weight} 40px ${webFont}`, `${words}০১২৩৪৫৬৭৮৯/:`));
  await Promise.allSettled(pieces); // without the web font the picture is still drawn, in the device's font

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = height;
  const c = canvas.getContext("2d")!;

  const text: Pen["text"] = (value, x, y, size, { color = "white", weight = 400, align = "left", max } = {}) => {
    let fitted = size;
    c.font = `${weight} ${fitted}px ${family}`;
    while (max && fitted > 18 && c.measureText(value).width > max) c.font = `${weight} ${(fitted -= 1)}px ${family}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y, max);
    return c.measureText(value).width;
  };

  const toBlob = () =>
    new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the image"))), "image/jpeg", 0.92),
    );
  return { c, text, toBlob };
}

/** Green field with rays, the red sun, and the memorial overprinted on it. The photo is cut off at `bottom`. */
export function drawScene({ c }: Pen, photo: HTMLImageElement, sun: { x: number; y: number; size: number }, bottom: number) {
  c.save();
  c.beginPath();
  c.rect(0, 0, WIDTH, bottom);
  c.clip();
  c.fillStyle = COLOR.flag;
  c.fillRect(0, 0, WIDTH, bottom);

  c.fillStyle = COLOR.ray;
  const step = Math.PI / 22.5;
  for (let angle = 0.07; angle < Math.PI * 2; angle += step * 2) {
    c.beginPath();
    c.moveTo(sun.x, sun.y);
    c.arc(sun.x, sun.y, 3000, angle, angle + step);
    c.fill();
  }

  c.fillStyle = COLOR.sun;
  c.beginPath();
  c.arc(sun.x, sun.y, sun.size / 2, 0, Math.PI * 2);
  c.fill();

  // the same proportions as the scene on the home page
  const width = sun.size / 0.37;
  const height = (width * 1080) / 1920;
  c.globalCompositeOperation = "multiply";
  c.drawImage(photo, 0, 8, photo.width, photo.height - 8, sun.x - width * 0.496, sun.y - height * 0.39, width, height);
  c.restore();
}

export function drawBrand({ c, text }: Pen, logo: HTMLImageElement, y: number) {
  c.drawImage(logo, MARGIN, y, 68, 68);
  text("Our Narayanganj", MARGIN + 86, y + 45, 32, { weight: 500 });
}
