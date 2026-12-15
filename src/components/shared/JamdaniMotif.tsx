// One "buti" from a jamdani sari, as threads on a 9 by 9 loom grid.
const ROWS = [
  "....#....",
  "...#.#...",
  "..#.#.#..",
  ".#.###.#.",
  "#.##.##.#",
  ".#.###.#.",
  "..#.#.#..",
  "...#.#...",
  "....#....",
];

const PATH = ROWS.flatMap((row, y) => [...row].map((cell, x) => (cell === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("");

export function JamdaniMotif({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 9 9" className={className} fill="currentColor" aria-hidden="true">
      <path d={PATH} />
    </svg>
  );
}
