import type { CSSProperties } from "react";

const COLORS = ["bg-son", "bg-nghe", "bg-ma", "bg-ho", "bg-card"];
const PETALS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: (i % 9) * 0.13,
  duration: 2.6 + (i % 5) * 0.35,
  size: 10 + (i % 4) * 3,
  drift: ((i % 7) - 3) * 22,
  color: COLORS[i % COLORS.length] ?? "bg-son",
}));

/** A shower of petals for a win. Each new `burst` number plays it once more; 0 shows nothing. */
export function Confetti({ burst }: { burst: number }) {
  if (burst <= 0) return null;
  return (
    <div key={burst} aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {PETALS.map((petal, i) => (
        <span
          key={i}
          className={`${petal.color} absolute top-0 block rounded-[65%_0_65%_0] border border-ink/40`}
          style={
            {
              left: `${petal.left}%`,
              width: petal.size,
              height: petal.size,
              "--drift": `${petal.drift}px`,
              animation: `petal-fall ${petal.duration}s ${petal.delay}s ease-in both`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
