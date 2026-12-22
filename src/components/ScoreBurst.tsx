import { useEffect, useRef, useState, type CSSProperties } from "react";

// Keep the reward visible after the board has advanced to the next frame.
export function ScoreBurst({
  score,
  unit = "điểm",
  enabled = true,
}: {
  score: number;
  unit?: string;
  enabled?: boolean;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const last = useRef(score);
  const [reward, setReward] = useState<{ points: number; total: number } | null>(null);
  useEffect(() => {
    const points = score - last.current;
    last.current = score;
    if (!enabled || points < 0) setReward(null);
    else if (points > 0) setReward({ points, total: score });
  }, [score, enabled]);
  useEffect(() => {
    if (!reward) return;
    // Use live board coordinates so the trail also works on the vertical phone board.
    const target = anchor.current;
    const animations: Animation[] = [];
    if (target && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const sources = target.closest("main")?.querySelectorAll("[data-capture]") ?? [];
      const end = target.getBoundingClientRect();
      const rects = Array.from(sources, (source) => source.getBoundingClientRect());
      if (rects.length)
        target.querySelectorAll<HTMLElement>("[data-pebble]").forEach((pebble, i) => {
          const start = rects[i % rects.length]!;
          const dx = start.left + start.width / 2 - end.left;
          const dy = start.top + start.height / 2 - end.top;
          animations.push(
            pebble.animate(
              [
                { transform: `translate(${dx}px,${dy}px) scale(.65)`, opacity: 1 },
                {
                  transform: `translate(${dx * 0.55 + (i - 2) * 21}px,${dy * 0.46 - 20}px) scale(1.15)`,
                  opacity: 1,
                },
                { transform: "translate(0,0) scale(.5)", opacity: 0 },
              ],
              { duration: 490, delay: 35 * i, easing: "ease-in-out" },
            ),
          );
        });
    }
    const timer = window.setTimeout(() => setReward(null), 1250);
    return () => {
      window.clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
    };
  }, [reward]);
  if (!reward) return null;
  return (
    <span
      key={reward.total}
      aria-hidden
      className="pointer-events-none absolute right-1 top-0 z-20"
    >
      <span ref={anchor} className="absolute right-5 top-8">
        {Array.from({ length: 5 }, (_, i) => (
          <span
            data-pebble
            key={i}
            className="absolute size-4 rounded-full border-2 border-ink bg-nghe opacity-0 shadow-sm"
          />
        ))}
      </span>
      <span className="reward block">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ "--angle": i * 45 + "deg" } as CSSProperties} />
        ))}
        <span className="brand-wordmark relative block whitespace-nowrap rounded-full border-2 border-ink bg-nghe px-3 py-1 text-xl text-ink shadow-[0_3px_0_var(--ink)] md:text-3xl">
          +{reward.points} {unit}
        </span>
      </span>
    </span>
  );
}
