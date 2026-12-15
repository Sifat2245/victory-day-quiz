"use client";

/**
 * Runs while the page is still being read, so the cover is there before the first paint.
 * Measures where the hero's sun is and sends the disc there. Without it, or with motion turned off, no cover shows.
 */
const SCRIPT = `(function () {
  var root = document.documentElement, splash = document.getElementById("splash"), sun = document.getElementById("sun");
  if (!splash || !sun || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.dataset.splash = "in";
  function open() {
    if (root.dataset.splash !== "in") return;
    var disc = document.getElementById("splash-disc"), a = disc.getBoundingClientRect(), b = sun.getBoundingClientRect();
    disc.style.transform = "translate(" + (b.left + b.width / 2 - a.left - a.width / 2) + "px," +
      (b.top + b.height / 2 - a.top - a.height / 2) + "px) scale(" + b.width / a.width + ")";
    root.dataset.splash = "out";
    setTimeout(function () { root.dataset.splash = "done"; }, 1000);
  }
  setTimeout(open, 2100);
  splash.addEventListener("click", open);
  addEventListener("keydown", open, { once: true });
})();`;

/** Only the server's HTML carries a script that runs. Coming back to this page from another one skips the opening. */
export function SplashScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "application/json"}
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
      suppressHydrationWarning
    />
  );
}
