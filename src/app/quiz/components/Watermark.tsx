/** Faint name and phone behind the question, so a shared screenshot shows whose it is. */
export function Watermark({ text }: { text: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -inset-x-1/4 inset-y-0 flex -rotate-12 flex-col justify-around">
        {Array.from({ length: 7 }, (_, i) => (
          <p key={i} className="whitespace-nowrap text-center text-lg text-ink/7">
            {Array(6).fill(text).join("     ")}
          </p>
        ))}
      </div>
    </div>
  );
}
