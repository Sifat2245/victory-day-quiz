const DIGITS = "০১২৩৪৫৬৭৮৯";
const ZONE = "Asia/Dhaka";

export const bn = (value: number | string) => String(value).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** 12:34 in Bangla digits */
export function bnClock(totalSec: number) {
  const s = Math.max(0, Math.ceil(totalSec));
  return bn(`${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);
}

export function bnDuration(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (!m) return `${bn(s)} সেকেন্ড`;
  return s ? `${bn(m)} মিনিট ${bn(s)} সেকেন্ড` : `${bn(m)} মিনিট`;
}

const MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];

/** ১৬ ডিসেম্বর ২০২৬. Spelled out here because browsers and the server format Bangla dates differently. */
export function bnDate(iso: string) {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date(iso)).split("-").map(Number);
  return `${bn(day)} ${MONTHS[month - 1]} ${bn(year)}`;
}

/** দুপুর ১২টা, সকাল ১০:৩০ */
export function bnTime(iso: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONE })
    .format(new Date(iso))
    .split(":")
    .map(Number);
  const hour = parts[0] % 24;
  const minute = parts[1];
  const period =
    hour < 4 ? "রাত" : hour < 6 ? "ভোর" : hour < 12 ? "সকাল" : hour < 15 ? "দুপুর" : hour < 18 ? "বিকেল" : hour < 20 ? "সন্ধ্যা" : "রাত";
  const h = hour % 12 || 12;
  return minute ? `${period} ${bn(h)}:${bn(String(minute).padStart(2, "0"))}` : `${period} ${bn(h)}টা`;
}
