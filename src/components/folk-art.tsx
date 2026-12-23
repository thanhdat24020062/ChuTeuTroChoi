/**
 * Hand-drawn folk motifs for the "Sân đình tuổi thơ" world: flat colour, one ink outline, like a
 * Đông Hồ woodblock print. All decorative, so every drawing is hidden from screen readers.
 */
import { useId } from "react";
import type { FolkGame } from "@/lib/folk-games";
import type { Formation } from "@/lib/outdoor-guides";

type ArtProps = { className?: string };

const INK = {
  stroke: "var(--ink)",
  strokeWidth: 2.5,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;
const THIN = { ...INK, strokeWidth: 1.6, fill: "none" } as const;

/** Overlay coordinates follow the original 720 × 960 water puppet artwork. */
export function TeuCostume() {
  const gold = useId();
  const chain = "M289 375 Q289 473 360 488 Q429 473 425 365";
  const buttons = [
    [266, 507],
    [243, 591],
    [218, 674],
    [465, 507],
    [491, 591],
    [518, 674],
  ] as const;
  return (
    <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 720 960">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0.55" y2="1">
          <stop stopColor="var(--card)" />
          <stop offset=".33" stopColor="var(--nghe)" />
          <stop offset=".58" stopColor="var(--ember-soft)" />
          <stop offset=".85" stopColor="var(--nghe)" />
          <stop offset="1" stopColor="var(--wood)" />
        </linearGradient>
      </defs>
      {buttons.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g transform={x < 360 ? undefined : "scale(-1 1)"}>
            <path d="M0 0h29" {...INK} strokeWidth="12" />
            <path d="M0 0h29" stroke="var(--nghe)" strokeWidth="6" />
          </g>
          <circle cy="4" r="17" fill="var(--ink)" opacity=".6" />
          <circle r="16" fill={`url(#${gold})`} stroke="var(--ink)" strokeWidth="4" />
          <circle r="6" fill="var(--wood)" />
          <circle cx="-5" cy="-6" r="4" fill="var(--card)" />
        </g>
      ))}
      <g fill="none" strokeLinecap="round">
        <path d={chain} stroke="var(--ink)" strokeWidth="17" />
        <path d={chain} stroke="var(--nghe)" strokeWidth="10" />
        <path d={chain} stroke="var(--card)" strokeDasharray="3 13" strokeWidth="5" />
      </g>
      <g className="teu-medallion">
        <ellipse
          cx="360"
          cy="497"
          rx="12"
          ry="19"
          fill={`url(#${gold})`}
          stroke="var(--ink)"
          strokeWidth="5"
        />
        <circle cx="360" cy="564" r="62" fill="var(--wood-deep)" opacity=".45" />
        <circle
          cx="360"
          cy="557"
          r="62"
          fill={`url(#${gold})`}
          stroke="var(--ink)"
          strokeWidth="6"
        />
        <circle
          cx="360"
          cy="557"
          r="50"
          fill="var(--jade)"
          stroke="var(--wood-deep)"
          strokeWidth="4"
        />
        <text
          x="360"
          y="581"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="68"
          fontWeight="900"
          fill="var(--card)"
        >
          AI
        </text>
        <path d="M316 523Q326 509 347 503" {...THIN} stroke="var(--card)" strokeWidth="6" />
      </g>
    </svg>
  );
}

export function TeuEyelids() {
  const lid = useId();
  return (
    <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 720 960">
      <defs>
        <radialGradient id={lid}>
          <stop offset="0.78" stopColor="var(--teu-skin)" />
          <stop offset="1" stopColor="var(--teu-skin)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {["translate(265 273) rotate(-6)", "translate(416 243) rotate(-14)"].map((transform, i) => (
        <g key={transform} transform={transform}>
          <g className={i === 0 ? "teu-lid" : "teu-lid teu-wink"}>
            <ellipse rx="57" ry="34" fill={`url(#${lid})`} />
            <path d="M-35 9Q0 -22 35 9" {...THIN} strokeWidth="9" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function TeuSparkles() {
  return (
    <svg
      aria-hidden
      className="teu-sparkles absolute inset-0 size-full overflow-visible"
      viewBox="0 0 720 960"
    >
      {["translate(625 131)", "translate(703 72) scale(.56)", "translate(79 166) scale(.74)"].map(
        (transform) => (
          <g key={transform} transform={transform}>
            <path
              d="M0 -53 Q6 -9 42 0 Q7 9 0 53 Q-7 9 -42 0 Q-6 -9 0 -53Z"
              {...INK}
              strokeWidth="6"
              fill="var(--nghe)"
            />
            <path d="M0 -19L6 0L0 19L-6 0Z" fill="var(--card)" />
          </g>
        ),
      )}
    </svg>
  );
}

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
};

export function Cloud({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 60" aria-hidden className={className}>
      <path
        d="M12 48C0 48 0 31 14 31 12 15 35 9 43 22 51 6 80 9 81 26c16-6 33 6 26 22Z"
        fill="var(--card)"
        {...INK}
      />
      <path d="M30 39c0-9 13-9 13 0 0 6-8 6-8 0M66 39c0-10 15-10 15 0 0 7-9 7-9 0" {...THIN} />
    </svg>
  );
}

export function Dinh({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 320 190" aria-hidden className={className}>
      <rect x="44" y="174" width="232" height="12" rx="3" fill="var(--board)" {...INK} />
      <rect x="58" y="163" width="204" height="12" rx="3" fill="var(--board)" {...INK} />
      <rect x="70" y="100" width="180" height="64" fill="var(--card)" {...INK} />
      <rect x="136" y="116" width="48" height="48" fill="var(--wood-deep)" {...INK} />
      <path d="M160 116v48M136 140h48" {...THIN} stroke="var(--card)" opacity="0.5" />
      {[76, 122, 188, 234].map((x) => (
        <rect key={x} x={x} y="100" width="10" height="64" fill="var(--wood)" {...INK} />
      ))}
      <path
        d="M14 92c44-6 78-22 98-52h96c20 30 54 46 98 52-18 13-40 15-54 12H68c-14 3-36 1-54-12Z"
        fill="var(--son)"
        {...INK}
      />
      <path
        d="M92 66h136M70 84h180M124 44l-22 58M196 44l22 58M160 40v62"
        {...THIN}
        opacity="0.45"
      />
      <rect x="108" y="30" width="104" height="12" rx="4" fill="var(--wood-deep)" {...INK} />
      <circle cx="160" cy="26" r="10" fill="var(--nghe)" {...INK} />
      <path d="M108 34c-8-2-12-8-10-14M212 34c8-2 12-8 10-14" {...THIN} strokeWidth={2.5} />
    </svg>
  );
}

export function Banyan({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 220 240" aria-hidden className={className}>
      <path d="M58 150v62M166 150v56M44 140v40" {...THIN} stroke="var(--wood)" strokeWidth={3} />
      <path d="M90 240c5-38-6-68-12-98h64c-6 30-17 60-12 98Z" fill="var(--wood)" {...INK} />
      <path d="M100 232c2-26-2-50-4-70M118 232c0-26 4-48 6-70" {...THIN} opacity="0.5" />
      <circle cx="62" cy="104" r="48" fill="var(--ma-deep)" {...INK} />
      <circle cx="158" cy="104" r="50" fill="var(--ma-deep)" {...INK} />
      <circle cx="110" cy="64" r="56" fill="var(--ma-deep)" {...INK} />
      <circle cx="110" cy="118" r="42" fill="var(--ma-deep)" {...INK} />
      <circle cx="92" cy="54" r="22" fill="var(--ma)" opacity="0.75" />
      <circle cx="150" cy="88" r="18" fill="var(--ma)" opacity="0.75" />
      <circle cx="56" cy="96" r="16" fill="var(--ma)" opacity="0.75" />
    </svg>
  );
}

export function Bamboo({ className }: ArtProps) {
  const stalk = (x: number, top: number, tilt: number) => (
    <g transform={`rotate(${tilt} ${x} 260)`}>
      <rect x={x - 5} y={top} width="10" height={260 - top} rx="4" fill="var(--ma)" {...INK} />
      {Array.from({ length: Math.floor((250 - top) / 38) }, (_, i) => (
        <path key={i} d={`M${x - 5} ${top + 30 + i * 38}h10`} {...THIN} />
      ))}
      <path
        d={`M${x} ${top + 8}c-16-10-26-6-30 2 12 6 22 4 30-2ZM${x} ${top + 20}c16-12 28-8 32 0-12 8-24 6-32 0Z`}
        fill="var(--ma-deep)"
        {...INK}
        strokeWidth={2}
      />
    </g>
  );
  return (
    <svg viewBox="0 0 100 260" aria-hidden className={className}>
      {stalk(28, 14, -4)}
      {stalk(54, 50, 2)}
      {stalk(76, 96, 7)}
    </svg>
  );
}

export function Kite({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 150" aria-hidden className={className}>
      <path
        d="M50 100c-12 14 12 22 0 36-6 6 4 10 2 14"
        {...THIN}
        stroke="var(--son)"
        strokeWidth={3}
      />
      <path d="M50 6 88 50 50 100 12 50Z" fill="var(--nghe)" {...INK} />
      <path d="M50 6 88 50H50Z" fill="var(--son)" {...INK} />
      <path d="M50 100 12 50h38Z" fill="var(--ho)" {...INK} />
      <path
        d="m44 116 12 6-12 4ZM58 132l-12 5 12 5Z"
        fill="var(--son)"
        {...INK}
        strokeWidth={1.6}
      />
    </svg>
  );
}

export function Lotus({ className }: ArtProps) {
  const pink = "color-mix(in oklch, var(--son) 42%, var(--card))";
  return (
    <svg viewBox="0 0 100 70" aria-hidden className={className}>
      <ellipse cx="50" cy="60" rx="42" ry="8" fill="var(--ma-deep)" {...INK} />
      <path
        d="M50 58C28 62 8 52 4 36c18-2 36 8 46 22ZM50 58c22 4 42-6 46-22-18-2-36 8-46 22Z"
        fill={pink}
        {...INK}
      />
      <path
        d="M50 56C30 52 18 36 20 20c16 4 26 18 30 36ZM50 56c20-4 32-20 30-36-16 4-26 18-30 36Z"
        fill={pink}
        {...INK}
      />
      <path d="M50 8c12 16 12 36 0 48-12-12-12-32 0-48Z" fill="var(--card)" {...INK} />
    </svg>
  );
}

/** A band of folk water waves, repeated across whatever width it is given. */
export function WaveBand({ className }: ArtProps) {
  const id = useId();
  return (
    <svg aria-hidden className={className} height="14" width="100%">
      <defs>
        <pattern id={id} width="36" height="14" patternUnits="userSpaceOnUse">
          <path
            d="M0 10Q9 0 18 10T36 10"
            fill="none"
            stroke="var(--jade)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill={`url(#${id})`} />
    </svg>
  );
}

/** The star at the centre of a Đông Sơn bronze drum. */
export function DrumSun({ className }: ArtProps) {
  const points = Array.from({ length: 28 }, (_, i) =>
    polar(50, 50, i % 2 === 0 ? 30 : 13, i * (360 / 28) - 90),
  ).join(" ");
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle
        cx="50"
        cy="50"
        r="40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="2 5"
      />
      <circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" strokeWidth="2" />
      <polygon points={points} fill="currentColor" />
    </svg>
  );
}

/** The pointer stays above the selected sector as the inner disc spins. */
export function FestivalWheel({ names, angle }: { names: string[]; angle: number }) {
  const sweep = 360 / names.length;
  const paints = ["--nghe", "--jade-soft", "--ma", "--ember-soft", "--ho", "--card"];
  return (
    <svg viewBox="0 0 360 360" className="block w-full overflow-visible" aria-hidden>
      <circle cx="180" cy="186" r="172" fill="var(--wood-deep)" {...INK} />
      <circle cx="180" cy="180" r="172" fill="var(--son)" {...INK} />
      <g className="lucky-wheel" style={{ transform: "rotate(" + angle + "deg)" }}>
        {names.map((name, i) => {
          const words = name.split(" "),
            split = Math.ceil(words.length / 2);
          return (
            <g key={name} transform={`rotate(${i * sweep} 180 180)`}>
              <path
                d={`M180 180 L${polar(180, 180, 156, -90 - sweep / 2)} A156 156 0 0 1 ${polar(180, 180, 156, -90 + sweep / 2)} Z`}
                fill={"var(" + paints[i] + ")"}
                {...INK}
              />
              <text
                x="180"
                y="68"
                fill="var(--ink)"
                fontFamily="var(--font-display-family)"
                textAnchor="middle"
                fontSize="17.5"
                fontWeight="800"
              >
                <tspan x="180">{words.slice(0, split).join(" ")}</tspan>
                <tspan x="180" dy="20">
                  {words.slice(split).join(" ")}
                </tspan>
              </text>
              <path d="M180 102l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="var(--wood-deep)" />
            </g>
          );
        })}
        {Array.from({ length: 30 }, (_, i) => (
          <circle
            key={i}
            cx="180"
            cy="16"
            r="4.5"
            transform={`rotate(${i * 12} 180 180)`}
            fill="var(--ember-soft)"
          />
        ))}
      </g>
      <circle cx="180" cy="180" r="44" fill="var(--nghe)" {...INK} />
      <svg x="140" y="140" width="80" height="80" color="var(--son)">
        <DrumSun />
      </svg>
      <path d="M162 4 Q180 -7 198 4 L180 42Z" fill="var(--nghe)" {...INK} strokeWidth="4" />
      <circle cx="180" cy="12" r="5" fill="var(--son)" />
    </svg>
  );
}

export function Swallows() {
  return (
    <svg
      viewBox="0 0 150 76"
      aria-hidden
      className="sky-birds pointer-events-none absolute left-[21%] top-3 w-24 sm:w-32"
    >
      {[
        "translate(4 32) scale(.62)",
        "translate(54 3) scale(.89)",
        "translate(101 46) scale(.49)",
      ].map((t) => (
        <g key={t} transform={t}>
          <path
            d="M0 6Q29 6 40 23Q53 4 83 0Q60 9 47 28L60 43L42 34L25 46L36 28Q23 15 0 6Z"
            fill="var(--ink)"
          />
          <path d="M37 24L45 26L42 31Z" fill="var(--son)" />
        </g>
      ))}
    </svg>
  );
}

export function MedalArt({ index, earned }: { index: number; earned: boolean }) {
  const Icon = [IconKite, IconDrum, IconFan, IconBoard, IconPlayers, IconDinh][index] ?? IconDinh;
  return (
    <span
      aria-hidden
      className={
        "relative inline-grid size-20 place-items-center " + (earned ? "" : "grayscale opacity-50")
      }
    >
      <svg viewBox="0 0 84 90" className="absolute inset-0 size-full">
        <path
          d="M23 45L9 84L24 78L33 88L43 52L54 88L64 78L77 84L61 45Z"
          fill="var(--son)"
          {...INK}
        />
        <circle cx="42" cy="38" r="35" fill="var(--nghe)" {...INK} />
        <circle cx="42" cy="38" r="29" fill="var(--card)" {...INK} strokeDasharray="3 3" />
      </svg>
      <Icon className="relative -top-1.5 size-9 text-ink" />
    </span>
  );
}

/* ---- Games in the courtyard ---- */

const PEBBLE_SPOTS = [
  [-8, -6],
  [6, -7],
  [0, 3],
  [-9, 7],
  [8, 6],
] as const;

/** Three frames of a sample turn. The accompanying caption describes the move. */
export function GameExampleArt({
  game,
  step,
  className,
}: ArtProps & { game: "o-an-quan" | "co-ganh" | "cau-do"; step: number }) {
  const cells = step === 0 ? [2, 1, 2, 0, 4] : [0, 2, 3, 0, step === 2 ? 0 : 4];
  return (
    <svg viewBox="0 0 320 172" aria-hidden className={className}>
      {game === "o-an-quan" ? (
        <g>
          <rect x="6" y="39" width="308" height="94" rx="23" fill="var(--board)" {...INK} />
          {cells.map((count, i) => (
            <g key={i} transform={`translate(${44 + i * 58} 86)`}>
              <rect
                x="-26"
                y="-37"
                width="52"
                height="74"
                rx="10"
                fill={step === 1 && (i === 1 || i === 2) ? "var(--nghe)" : "var(--card)"}
                {...INK}
                stroke={i === [0, 3, 4][step] ? "var(--son)" : "var(--ink)"}
                strokeWidth={i === [0, 3, 4][step] ? 4 : 1.8}
              />
              {Array.from({ length: count }, (_, j) => (
                <ellipse
                  key={j}
                  cx={j % 2 ? 10 : -10}
                  cy={j < 2 ? -10 : 10}
                  rx="8"
                  ry="9"
                  fill={j % 2 ? "var(--wood)" : "var(--stone)"}
                  {...INK}
                  strokeWidth={1.6}
                />
              ))}
            </g>
          ))}
          {step < 2 ? (
            <path
              d={
                step === 0
                  ? "M44 31Q74 2 102 31m-13-2 13 2 -2 -13M102 31Q132 2 160 31m-13-2 13 2 -2 -13"
                  : "M160 31Q218 -7 276 31m-15 0h15l-4-13"
              }
              {...THIN}
              stroke="var(--son)"
              strokeWidth={3}
            />
          ) : (
            <text
              x="276"
              y="93"
              textAnchor="middle"
              fontSize="20"
              fontWeight="bold"
              fill="var(--son)"
            >
              +4
            </text>
          )}
          <text
            x="160"
            y="154"
            fontSize="12"
            fontWeight="bold"
            fill="var(--ink)"
            textAnchor="middle"
          >
            Hàng ô dân của em
          </text>
        </g>
      ) : game === "co-ganh" ? (
        <g>
          <rect x="44" y="7" width="232" height="158" rx="18" fill="var(--board)" {...INK} />
          <path
            d="M88 13V159M160 13V159M232 13V159M50 49H270M50 121H270M88 121L160 49 232 121"
            {...THIN}
            strokeWidth={2.5}
          />
          {[88, 160, 232].map((x) => (
            <g key={x} transform={`translate(${x} ${x === 160 && step === 0 ? 121 : 49})`}>
              <circle
                r="21"
                fill={x === 160 || step === 2 ? "var(--son)" : "var(--jade)"}
                {...INK}
              />
              <path d="M-12 -7q4 -8 14 -7" {...THIN} stroke="var(--card)" strokeWidth={3} />
            </g>
          ))}
          {step === 0 ? (
            <>
              <circle cx="160" cy="49" r="20" fill="var(--nghe)" {...INK} strokeDasharray="5 4" />
              <path d="M160 93V49m-10 11 10-11 10 11" {...THIN} strokeWidth={4} />
            </>
          ) : null}
          {step === 1 && (
            <path
              d="M154 90H88l10 -9m-10 9 10 9M166 90H232l-10 -9m10 9 -10 9"
              {...THIN}
              strokeWidth={3}
            />
          )}
          {step === 2 && (
            <text
              x="160"
              y="106"
              textAnchor="middle"
              fontSize="18"
              fontWeight="bold"
              fill="var(--ink)"
            >
              Gánh 2 quân!
            </text>
          )}
        </g>
      ) : (
        <g textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="bold">
          <rect x="10" y="14" width="300" height="144" rx="16" fill="var(--card)" {...INK} />
          <text x="160" y="40">
            Con gì gáy ò ó o mỗi sáng?
          </text>
          {["Gà trống", "Vịt con", "Mèo con", "Chim sẻ"].map((label, i) => (
            <g
              key={label}
              transform={`translate(${90 + (i % 2) * 140} ${76 + Math.floor(i / 2) * 46})`}
            >
              <rect
                x="-64"
                y="-18"
                width="128"
                height="36"
                rx="10"
                fill={
                  i === 0 && step ? (step === 2 ? "var(--ma)" : "var(--nghe)") : "var(--background)"
                }
                {...INK}
                strokeWidth={1.6}
              />
              <text y="5">
                {step === 2 && i === 0 ? "✓ " : ""}
                {label}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

const skin = "color-mix(in oklch, var(--nghe) 32%, var(--card))";
export function HandArt({
  sign,
  stone = false,
  className,
}: ArtProps & { sign: "fist" | "peace" | "open"; stone?: boolean }) {
  return (
    <svg viewBox="0 0 120 124" aria-hidden className={className}>
      <g fill={skin} {...INK} strokeWidth="3.2">
        {sign === "open" ? (
          <path d="M40 108V93Q23 80 13 54Q9 42 20 44L34 58L26 25Q24 14 36 16L49 46L46 14Q46 3 58 7L64 43L69 14Q73 3 82 13L80 47L89 29Q95 20 102 30L96 69Q95 84 84 94V108Z" />
        ) : (
          <>
            <path d="M37 107L36 90Q18 78 20 58L31 43H90Q104 49 98 76L84 95V107Z" />
            {sign === "peace" ? (
              <path d="M34 59L20 18Q20 6 32 9L54 46L69 9Q80 3 83 17L72 61Z" />
            ) : (
              <>
                <rect x="24" y="35" width="21" height="37" rx="10" />
                <rect x="45" y="30" width="21" height="40" rx="10" />
              </>
            )}
            <rect x="65" y="35" width="19" height="36" rx="9" />
            <rect x="83" y="43" width="17" height="30" rx="8" />
            <path d="M21 66Q21 53 33 53H59Q70 59 61 68L46 71Q51 77 48 82" />
          </>
        )}
        <path d="M33 99H87L89 114H31Z" fill="var(--son)" />
        <path d="M43 106H68" {...THIN} stroke="var(--nghe)" strokeWidth="4" />
        {stone && <ellipse cx="64" cy="68" rx="13" ry="10" fill="var(--jade)" />}
      </g>
    </svg>
  );
}

export function HandDemoArt({
  guessing,
  step = 0,
  className,
}: ArtProps & { guessing: boolean; step?: number }) {
  return (
    <svg viewBox="0 0 300 154" className={className} aria-hidden>
      <circle cx="150" cy="78" r="69" fill="var(--nghe)" opacity=".45" />
      <svg x="19" y="14" width="118" height="124">
        <HandArt sign={guessing && step === 2 ? "open" : "fist"} stone={guessing && step === 2} />
      </svg>
      <g transform="translate(281 14) scale(-1 1)">
        <svg width="118" height="124">
          <HandArt sign={guessing ? "fist" : step === 0 ? "open" : "peace"} />
        </svg>
      </g>
      {guessing && step === 0 && (
        <ellipse cx="150" cy="68" rx="12" ry="9" fill="var(--jade)" {...INK} />
      )}
      {step === 1 && <path d="M54 12l12 10 11 -16" {...THIN} strokeWidth="5" stroke="var(--son)" />}
      {step === 2 && (
        <text x="150" y="87" textAnchor="middle" fontSize="21" fontWeight="bold" fill="var(--ink)">
          +1
        </text>
      )}
    </svg>
  );
}

type Pose =
  | "run"
  | "sit"
  | "hold"
  | "up"
  | "kick"
  | "reach"
  | "jump"
  | "pull"
  | "walk"
  | "hide"
  | "balance"
  | "point";
const arms: Record<Pose, string> = {
  run: "M-11 27L-27 36 -22 46M11 28L24 38 34 25",
  sit: "M-10 30L9 45 33 43M11 29L22 36 38 39",
  hold: "M-11 28L-23 33 -36 30M11 28L23 33 36 30",
  up: "M-10 27L-25 16 -30 1M10 27L25 16 30 1",
  kick: "M-10 28L-33 36M10 27L32 19",
  reach: "M-10 30L-14 45M10 28L28 20 39 10",
  jump: "M-10 27L-30 43M10 27L30 43",
  pull: "M-11 32L13 43 36 42M11 30L31 40 46 41",
  walk: "M-12 30L-24 40M12 29L26 44",
  hide: "M-10 28L-25 18 -12 1M10 28L25 18 12 1",
  balance: "M-11 27L-28 29M11 27L28 29",
  point: "M-11 31L-9 47M12 29L28 33 36 48",
};
const strides: Partial<Record<Pose, string>> = {
  run: "M-6 53L-12 70 -30 63M5 53L21 65 12 81",
  sit: "M-8 52L8 66 40 66M6 51L20 60 41 58",
  jump: "M-7 52L-14 66 -9 76M7 52L12 68 23 70",
  kick: "M-7 52L-10 81M5 52L26 65 42 54",
  pull: "M-8 51L-19 81M6 52L23 81",
  walk: "M-6 52L-17 77M6 52L19 80",
};
const shirts = ["var(--son)", "var(--jade)", "var(--nghe)", "var(--ma-deep)"] as const;
function child(
  x: number,
  y: number,
  pose: Pose,
  color = 0,
  flip = false,
  scale = 1,
  blind = false,
) {
  const legs = strides[pose] ?? "M-7 52L-10 81M7 52L11 81";
  return (
    <g
      key={x + "-" + y}
      transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}
      {...INK}
      strokeWidth={2}
    >
      <ellipse
        cx={pose === "sit" ? 12 : 0}
        cy={pose === "sit" ? 71 : 86}
        rx="33"
        ry="5"
        stroke="none"
        fill="var(--ink)"
        opacity=".14"
      />
      <g className={`figure action pose-${pose} outfit-${color}`}>
        <g className="action legs">
          <path d={legs} fill="none" strokeWidth="12" />
          <path d={legs} fill="none" stroke="var(--wood-deep)" strokeWidth="7" />
        </g>
        <g className="action arms">
          <path d={arms[pose]} fill="none" strokeWidth="11" />
          <path d={arms[pose]} fill="none" stroke={skin} strokeWidth="7" />
        </g>
        <path
          d="M-8 18L-18 25 -14 37 -10 36 -15 55Q2 61 16 54L13 36 18 35 17 24 7 18Z"
          fill={shirts[color]}
        />
        <path d="M-11 48L14 46" stroke="var(--card)" strokeWidth="3" />
        <path d="M-5 20L2 26 9 19" fill="var(--card)" />
        {color % 2 === 1 && (
          <>
            <circle cx="-17" cy="-10" r="8" fill="var(--ink)" />
            <circle cx="-15" cy="-8" r="4" fill="var(--son)" />
          </>
        )}
        <circle cx="0" cy="0" r="20" fill={skin} />
        <path d="M-19 3C-30 -27 14 -32 20 -6Q13 -4 5 -10Q4 -3 -13 -4L-16 6Z" fill="var(--ink)" />
        <path d="M-13 -14q5-5 14 -5" stroke="var(--wood)" fill="none" />
        <circle cx="-17" cy="4" r="4" fill={skin} />
        {color === 2 && (
          <path d="M-20 -9Q-3 -18 18 -11L20 -6Q-5 -11 -21 -4L-29 3L-26 -11Z" fill="var(--son)" />
        )}
        {color === 3 && <path d="M-18 1q-13 9 -8 22l8-8Z" fill="var(--ink)" />}
        {blind ? (
          <path d="M-19 -4H19L20 6H-18L-27 13L-26 -5Z" fill="var(--son)" />
        ) : (
          <path d="M-6 1q2-4 4 0M9 1q2-4 4 0" fill="none" />
        )}
        <ellipse cx="-8" cy="7" rx="4" ry="2.5" stroke="none" fill="var(--brick)" />
        <path d="M0 9Q5 16 10 8" fill="var(--son)" />
      </g>
    </g>
  );
}

function playScene(id: string) {
  const ball = (x: number, y: number, r = 9, color = "var(--son)") => (
    <g key={x + "-" + y} className="action ball" data-x={x}>
      <circle cx={x} cy={y} r={r} {...INK} fill={color} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="var(--card)" />
    </g>
  );
  const music = (
    <path
      className="action music-note"
      d="M148 39v-21l21 -6v20m-21 6c-13 -6 -15 10 -4 6Zm21-6c-12 -6 -15 10 -4 6Z"
      {...INK}
      fill="var(--son)"
    />
  );
  const arc = <path d="M105 81Q152 -15 222 54" {...THIN} strokeDasharray="5 6" />;
  const flag = (
    <path className="action game-flag" d="M160 132V52l27 12-27 13" {...INK} fill="var(--son)" />
  );
  switch (id) {
    case "choi-chuyen":
      return (
        <>
          {child(120, 69, "sit")}
          {ball(181, 44, 13, "var(--jade)")}
          <path d="M180 65v22M190 60v14" {...THIN} />
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M${170 + i * 6} 140l18 -31`}
              {...INK}
              stroke="var(--wood-deep)"
              strokeWidth={4}
            />
          ))}
        </>
      );
    case "keo-cua-lua-xe":
      return (
        <>
          {music}
          {child(119, 65, "sit", 0)}
          {child(201, 65, "sit", 1, true)}
          <path className="action hand-join" d="M154 105h12m-12 6h12" {...INK} strokeWidth="5" />
        </>
      );
    case "lon-cau-vong":
      return (
        <>
          {music}
          {child(129, 54, "up", 1)}
          {child(191, 54, "up", 2, true)}
          <path
            d="M86 69Q90 4 140 20M180 20Q235 4 234 69"
            stroke="var(--son)"
            strokeDasharray="5 5"
            fill="none"
            strokeWidth="3"
          />
        </>
      );
    case "chi-chi-chanh-chanh":
      return (
        <>
          {child(97, 67, "point", 2)}
          {child(223, 67, "point", 1, true)}
          <svg x="116" y="45" width="88" height="102" className="action catch-palm">
            <HandArt sign="open" />
          </svg>
        </>
      );
    case "nu-na-nu-nong":
      return (
        <>
          {music}
          {[0, 1, 2, 3].map((i) => child(62 + i * 54, 63 + i * 2, "sit", i))}
          <path d="M87 149H253l-9-6m9 6-9 6" {...THIN} stroke="var(--son)" strokeWidth="3" />
        </>
      );
    case "chim-bay-co-bay":
      return (
        <>
          {child(74, 54, "up", 1)}
          {child(159, 68, "hold", 0, false, 0.86)}
          {child(242, 54, "up", 2, true)}
          <path
            className="action bird"
            d="M113 21q19 -8 32 6q13 -21 32 -15q-20 2 -30 22Z"
            {...INK}
            fill="var(--card)"
          />
        </>
      );
    case "tron-tim":
      return (
        <>
          {child(231, 60, "walk", 1, true)}
          <svg x="166" y="0" width="149" height="146">
            <Banyan />
          </svg>
          {child(80, 56, "hide", 2)}
          <text x="114" y="45" fontWeight="bold" fontSize="18" fill="var(--ink)">
            1, 2, 3…
          </text>
        </>
      );
    case "nhay-lo-co":
      return (
        <>
          {child(87, 48, "kick", 1)}
          <g transform="translate(140 108) skewX(-26)">
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${i * 31} ${i % 2 ? 12 : 0})`}>
                <rect
                  width="31"
                  height="30"
                  {...INK}
                  fill={i % 2 ? "var(--nghe)" : "var(--card)"}
                />
                <text x="15" y="21" textAnchor="middle" fontWeight="bold" fill="var(--ink)">
                  {i + 1}
                </text>
              </g>
            ))}
          </g>
          {ball(188, 95, 5)}
        </>
      );
    case "ban-bi":
      return (
        <>
          {child(82, 66, "sit", 1)}
          <ellipse cx="209" cy="124" rx="61" ry="22" {...THIN} strokeDasharray="4 3" />
          {ball(122, 122, 8)}
          {ball(190, 130, 9, "var(--jade)")}
          {ball(224, 120, 9)}
          {ball(245, 134, 7, "var(--nghe)")}
          <path d="M133 122h32l-6-6m6 6-6 6" {...THIN} />
        </>
      );
    case "danh-quay":
      return (
        <>
          {child(91, 52, "point", 2)}
          <path d="M125 99Q173 47 205 95" {...THIN} />
          <g transform="translate(203 92) rotate(15)">
            <g className="action spinning-top">
              <path d="M-35 -5Q-30 -43 0 -39Q32 -42 35 -5L0 48Z" {...INK} fill="var(--son)" />
              <ellipse rx="35" ry="10" cy="-5" {...INK} fill="var(--nghe)" />
              <path
                d="M-20 20Q0 30 20 20M-42 -14Q-71 3 -42 16M42 -14Q65 3 42 12"
                {...THIN}
                strokeWidth="3"
              />
            </g>
          </g>
        </>
      );
    case "nhay-day":
      return (
        <>
          <path className="action swing-rope" d="M78 96Q160 -74 242 96" {...THIN} strokeWidth="4" />
          {child(52, 74, "hold", 1, false, 0.72)}
          {child(268, 74, "hold", 3, true, 0.72)}
          {child(160, 48, "jump", 0)}
        </>
      );
    case "da-cau":
      return (
        <>
          {child(125, 55, "kick", 2)}
          {arc}
          <g transform="translate(203 62) rotate(27)">
            <g className="action shuttle">
              <path
                d="M-4 15L-19 -20L-3 -10L0 -29L13 -11L20 -16L5 15Z"
                {...INK}
                fill="var(--card)"
              />
              <rect width="19" height="9" x="-9" y="12" rx="4" {...INK} fill="var(--son)" />
            </g>
          </g>
        </>
      );
    case "rong-ran-len-may":
      return (
        <>
          {child(55, 64, "run", 2)}
          {[0, 1, 2, 3].map((i) =>
            child(130 + i * 44, 53 + i * 6, i === 0 ? "hold" : "pull", i, true, 1 - i * 0.08),
          )}
        </>
      );
    case "dung-dang-dung-de":
      return (
        <>
          {music}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <ellipse cx={64 + i * 64} cy="135" rx="30" ry="10" {...THIN} strokeDasharray="4 3" />
              {child(64 + 64 * i, 58, "hold", i, false, 0.9)}
            </g>
          ))}
        </>
      );
    case "bit-mat-bat-de":
      return (
        <>
          {child(98, 55, "hold", 0, false, 1, true)}
          {child(219, 55, "run", 1)}
          <path d="M202 31l-8 -10M221 27l4-12M236 34l10 -9" {...THIN} strokeWidth="3" />
        </>
      );
    case "ca-sau-len-bo":
    case "tha-dia-ba-ba":
      return (
        <>
          <path d="M105 79H206L248 162H64Z" {...INK} fill="var(--ho)" />
          {child(62, 65, "jump", 2)}
          {child(254, 64, "up", 1, true, 0.9)}
          {child(154, 62, "hold", 0)}
          {id === "ca-sau-len-bo" ? (
            <path
              d="M111 140l15-12 9 10 15-10 9 10 15-10 9 10 15-10 12 12Z"
              {...INK}
              fill="var(--ma)"
            />
          ) : (
            music
          )}
        </>
      );
    case "meo-duoi-chuot":
      return (
        <>
          {child(131, 46, "up", 1)}
          {child(191, 46, "up", 2, true)}
          <g className="action mouse-chase">
            {child(71, 70, "run", 0, false, 0.88)}
            {child(174, 91, "run", 3, false, 0.75)}
            <path d="M56 60L55 41L69 53L83 40L86 61" {...INK} fill="var(--son)" />
            {ball(162, 74, 6, "var(--wood)")}
            {ball(185, 74, 6, "var(--wood)")}
          </g>
        </>
      );
    case "keo-co":
      return (
        <>
          <path d="M20 94H300" stroke="var(--wood-deep)" strokeWidth="8" />
          {child(53, 60, "pull", 0, false, 0.85)}
          {child(103, 53, "pull", 2)}
          {child(217, 53, "pull", 1, true)}
          {child(267, 60, "pull", 3, true, 0.85)}
          <path d="M151 86h16l-6 38-7-7-8 4Z" {...INK} fill="var(--son)" />
        </>
      );
    case "cuop-co":
      return (
        <>
          {flag}
          {child(90, 53, "run", 0)}
          {child(230, 53, "run", 1, true)}
          <path d="M160 137v24" {...THIN} strokeDasharray="4 3" />
        </>
      );
    case "nhay-bao-bo":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${78 + i * 82} ${i === 1 ? 29 : 51})`}>
              <g className="action sack" style={{ animationDelay: i * 0.14 + "s" }}>
                {child(0, 0, "jump", i)}
                <path d="M-30 40Q0 48 30 40L24 86Q0 96 -24 86Z" {...INK} fill="var(--board)" />
                <path d="M-15 54l18 25M8 54l11 17M-19 70L0 55M1 80l17-15" {...THIN} opacity=".55" />
              </g>
            </g>
          ))}
        </>
      );
    case "tha-dieu":
      return (
        <>
          <path className="action kite-thread" d="M112 66Q192 119 222 51" {...THIN} />
          {child(73, 56, "reach", 0)}
          <svg className="action flying-kite" x="172" y="0" width="106" height="130">
            <Kite />
          </svg>
        </>
      );
    case "di-ca-kheo":
      return (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${104 + 110 * i} ${28 + i * 6})`}>
              <path
                className="action stilt"
                d="M-28 10v109M28 10v109M-28 86h19M28 86H9"
                {...INK}
                stroke="var(--wood-deep)"
                strokeWidth="6"
              />
              {child(0, 0, "balance", i)}
            </g>
          ))}
        </>
      );
    case "nem-con":
      return (
        <>
          {child(77, 55, "reach", 1)}
          <path d="M234 140V63" {...INK} strokeWidth="5" />
          <circle cx="234" cy="40" r="25" {...THIN} strokeWidth="7" stroke="var(--son)" />
          {arc}
          <g className="action throw-ball">
            {ball(175, 33, 10, "var(--nghe)")}
            <path d="M167 41l-16 13 3-10-15 5" {...THIN} strokeWidth="4" stroke="var(--son)" />
          </g>
        </>
      );
  }
  return null;
}

// Each game takes place in a familiar setting with its own palette and landmarks.
const settings: Record<
  string,
  "porch" | "temple" | "lotus" | "fields" | "festival" | "grove" | "mountains" | "yard"
> = {
  "choi-chuyen": "porch",
  "keo-cua-lua-xe": "lotus",
  "lon-cau-vong": "festival",
  "chi-chi-chanh-chanh": "yard",
  "nu-na-nu-nong": "temple",
  "chim-bay-co-bay": "fields",
  "tron-tim": "grove",
  "nhay-lo-co": "yard",
  "ban-bi": "temple",
  "danh-quay": "mountains",
  "nhay-day": "festival",
  "da-cau": "fields",
  "rong-ran-len-may": "temple",
  "dung-dang-dung-de": "lotus",
  "bit-mat-bat-de": "grove",
  "ca-sau-len-bo": "lotus",
  "tha-dia-ba-ba": "fields",
  "meo-duoi-chuot": "yard",
  "keo-co": "festival",
  "cuop-co": "temple",
  "nhay-bao-bo": "mountains",
  "tha-dieu": "fields",
  "di-ca-kheo": "grove",
  "nem-con": "mountains",
};

function Landscape({ id }: { id: string }) {
  const scene = settings[id];
  const sunset = scene === "fields" || scene === "temple";
  const river = scene === "lotus";
  const tiles = ["porch", "temple", "yard"].includes(scene ?? "");
  const sunLeft = id === "tha-dieu" || id === "nem-con" || id === "tron-tim";
  return (
    <g>
      <rect width="320" height="162" fill="var(--card)" />
      <rect
        width="320"
        height="162"
        fill={sunset ? "var(--nghe)" : scene === "grove" ? "var(--ma)" : "var(--ho)"}
        opacity={scene === "mountains" ? ".62" : ".35"}
      />
      <circle
        cx={sunLeft ? 62 : 273}
        cy={sunset ? 54 : 32}
        r={sunset ? 33 : 20}
        fill={sunset ? "var(--brick)" : "var(--nghe)"}
      />
      <g className="action scene-cloud">
        <svg x={sunLeft ? 110 : 68} y="6" width="68" height="30">
          <Cloud />
        </svg>
      </g>
      {scene === "mountains" ? (
        <>
          <path
            d="M0 66L60 11L110 59 147 29 202 72 276 9 320 51V130H0Z"
            fill="var(--jade)"
            opacity=".6"
          />
          <path
            d="M0 82L32 47 79 77 119 38 170 89 213 60 230 78 302 34 320 46V127H0Z"
            fill="var(--ma-deep)"
          />
          <path d="M0 88Q44 62 170 90T320 69V124H0Z" fill="var(--ma)" />
          <path d="M0 100Q80 74 193 96T320 82" {...THIN} stroke="var(--nghe)" strokeWidth="6" />
        </>
      ) : (
        <>
          <path
            d="M0 79Q38 22 123 78Q178 46 224 74Q264 52 320 56V109H0Z"
            fill="var(--ma-deep)"
            opacity=".68"
          />
          <path d="M0 83Q83 55 181 81T320 67V105H0Z" fill="var(--ma)" />
        </>
      )}
      {scene === "fields" && (
        <>
          <path d="M0 78Q78 62 134 81Q252 56 320 78V114H0Z" fill="var(--nghe)" />
          <path
            d="M0 91Q140 55 286 91M74 105Q193 78 320 89M198 28q7 -7 13 1 7 -10 13 -4M161 17q5 -4 10 2 8 -7 12 -3"
            {...THIN}
            stroke="var(--wood-deep)"
          />
          {[6, 14, 23, 31, 290, 302, 313].map((x) => (
            <path
              key={x}
              d={`M${x} 100q2 -22 8 -28m-8 24 -6-14m7 8 7-9`}
              {...THIN}
              stroke="var(--ma-deep)"
              strokeWidth={2}
            />
          ))}
        </>
      )}
      {river && (
        <>
          <rect y="76" width="320" height="36" fill="var(--ho)" />
          <path
            d="M5 85h44m20 9h73m49 -9h63m22 5h36M3 97h24"
            {...THIN}
            stroke="var(--card)"
            strokeWidth={2}
          />
          {[0, 262].map((x) => (
            <svg x={x} y="62" width="55" height="40" key={x}>
              <Lotus />
            </svg>
          ))}
        </>
      )}
      {scene === "temple" && (
        <>
          <svg x="165" y="17" width="154" height="89">
            <Dinh />
          </svg>
          <svg x="-29" y="5" width="110" height="95">
            <Banyan />
          </svg>
        </>
      )}
      {scene === "grove" && (
        <>
          {[4, 31, 269, 296].map((x, i) => (
            <svg key={x} x={x - 9} y={i % 2 ? 17 : -13} width="43" height="133">
              <Bamboo />
            </svg>
          ))}
          <path d="M0 106Q29 28 66 106M254 102Q266 46 320 90V112" fill="var(--ma-deep)" />
        </>
      )}
      {scene === "porch" && (
        <>
          <rect x="0" width="320" height="104" fill="var(--board)" />
          <rect x="64" y="10" width="90" height="90" fill="var(--wood-deep)" {...INK} />
          <path d="M109 10v89M64 58h90M77 24h24M119 24h24" {...THIN} stroke="var(--board)" />
          <circle cx="239" cy="52" r="32" fill="var(--nghe)" {...INK} />
          <path
            d="M237 82v-49m0 20 12 -12m-12 22 -15-11M207 52h64"
            {...THIN}
            stroke="var(--wood-deep)"
          />
          <path d="M7 0V105M311 0V105" {...THIN} stroke="var(--son)" strokeWidth="17" />
          <path d="M0 17L320 17V0H0Z" {...INK} fill="var(--wood-deep)" />
        </>
      )}
      {scene === "yard" && (
        <>
          <rect x="0" y="69" width="320" height="36" fill="var(--card)" />
          <path d="M0 69h320" {...INK} stroke="var(--brick)" strokeWidth="7" />
          <svg x="240" y="-10" width="106" height="118">
            <Banyan />
          </svg>
          <svg x="-2" y="20" width="34" height="82">
            <Bamboo />
          </svg>
        </>
      )}
      <path
        d="M0 103Q155 95 320 103V162H0Z"
        fill={tiles ? "var(--board)" : scene === "fields" ? "var(--nghe)" : "var(--ma)"}
      />
      {tiles ? (
        <path
          d="M0 119h320M0 145h320M60 103L4 162M105 102L77 162M160 102V162M215 102L244 162M260 102L314 162"
          stroke="var(--wood-deep)"
          strokeWidth="1.4"
          opacity=".48"
        />
      ) : (
        <>
          <ellipse cx="160" cy="138" rx="182" ry="33" fill="var(--card)" opacity=".6" />
          <path
            d="M10 133l-4-10 9 6 5-9M295 143l-6-12 10 9 7-10M277 120l5 6 6-9"
            {...THIN}
            stroke="var(--ma-deep)"
            strokeWidth={2.5}
          />
        </>
      )}
      {scene === "festival" && (
        <>
          <svg width="320" height="48" y="-6">
            <Festoon />
          </svg>
          {[15, 305].map((x) => (
            <g key={x} transform={`translate(${x} 44)`}>
              <path d="M0 -48v76" {...INK} />
              <ellipse rx="13" ry="17" fill="var(--son)" {...INK} />
              <path
                d="M-6-15Q-13 0-6 15M6-15Q13 0 6 15M0 -16v32"
                fill="none"
                stroke="var(--nghe)"
                strokeWidth="2"
              />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

export function OutdoorArt({ id, className }: ArtProps & { id: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 162"
      data-scene={id}
      className={`folk-scene ${className ?? ""}`}
    >
      <Landscape id={id} />
      <g className="actors">{playScene(id)}</g>
    </svg>
  );
}

export function OnlineArt({
  path,
  className,
}: ArtProps & { path: NonNullable<FolkGame["playPath"]> }) {
  if (path === "/o-an-quan") return <OAnQuanArt className={className ?? ""} />;
  if (path === "/co-ganh") return <CoGanhArt className={className ?? ""} />;
  if (path === "/cau-do") return <CauDoArt className={className ?? ""} />;
  const hide = path === "/tap-tam-vong";
  return (
    <svg viewBox="0 0 240 166" className={className} aria-hidden>
      <g transform="rotate(-14 67 108)">
        <svg x="3" y="29" width="118" height="125" className="hand-left">
          <HandArt sign={hide ? "open" : "fist"} stone={hide} />
        </svg>
      </g>
      <g transform="translate(240 0) scale(-1 1) rotate(-15 69 102)">
        <svg x="5" y="21" width="118" height="125" className="hand-right">
          <HandArt sign={hide ? "fist" : "peace"} />
        </svg>
      </g>
      {hide ? (
        <text
          x="144"
          y="55"
          className="brand-wordmark"
          fontSize="59"
          fill="var(--son)"
          {...INK}
          paintOrder="stroke"
        >
          ?
        </text>
      ) : (
        <path d="M102 43 90 15l23 11L129 5l4 39-12-6Z" fill="var(--nghe)" {...INK} />
      )}
    </svg>
  );
}

export function Festoon({ className }: ArtProps) {
  return (
    <svg aria-hidden viewBox="0 0 300 54" className={className}>
      <path d="M0 4Q150 54 300 4" {...THIN} />
      {Array.from({ length: 10 }, (_, i) => {
        const t = (i + 0.5) / 10;
        return (
          <path
            key={i}
            d="M-11 0h22L0 22Z"
            transform={`translate(${300 * t} ${4 + 100 * t * (1 - t)}) rotate(${18 - 36 * t})`}
            {...INK}
            strokeWidth="1.7"
            fill={["var(--son)", "var(--nghe)", "var(--jade)", "var(--ma)"][i % 4]}
          />
        );
      })}
    </svg>
  );
}

export function OAnQuanArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 300 160" aria-hidden className={className}>
      <path
        d="M70 26h160a54 54 0 0 1 0 108H70a54 54 0 0 1 0-108Z"
        fill="var(--card)"
        {...INK}
        strokeWidth={3.5}
      />
      <path
        d="M70 26v108M102 26v108M134 26v108M166 26v108M198 26v108M230 26v108M70 80h160"
        {...THIN}
        strokeWidth={2.5}
      />
      <ellipse cx="43" cy="80" rx="15" ry="20" fill="var(--son)" {...INK} />
      <ellipse cx="257" cy="80" rx="15" ry="20" fill="var(--jade)" {...INK} />
      <path
        d="M36 72c3-6 8-7 12-5M250 72c3-6 8-7 12-5"
        {...THIN}
        stroke="var(--card)"
        opacity="0.6"
      />
      {Array.from({ length: 10 }, (_, cell) => {
        const cx = 86 + 32 * (cell % 5);
        const cy = cell < 5 ? 53 : 107;
        return PEBBLE_SPOTS.slice(0, 3 + ((cell * 3) % 3)).map(([dx, dy], i) => (
          <ellipse
            key={`${cell}-${i}`}
            cx={cx + dx}
            cy={cy + dy}
            rx={4.6 + (i % 2)}
            ry={3.8}
            transform={`rotate(${(cell * 31 + i * 47) % 60} ${cx + dx} ${cy + dy})`}
            fill={i % 3 === 1 ? "var(--wood)" : "var(--stone)"}
            {...INK}
            strokeWidth={1.4}
          />
        ));
      })}
    </svg>
  );
}

export function CauDoArt({ className }: ArtProps) {
  const cx = 110;
  const cy = 168;
  const slats = Array.from({ length: 7 }, (_, i) => {
    const a = 204 + i * 18.9;
    const b = a + 18.9;
    return {
      d: `M${polar(cx, cy, 46, a)}L${polar(cx, cy, 132, a)}A132 132 0 0 1 ${polar(cx, cy, 132, b)}L${polar(cx, cy, 46, b)}A46 46 0 0 0 ${polar(cx, cy, 46, a)}Z`,
      fill: i % 2 === 0 ? "var(--nghe)" : "var(--card)",
    };
  });
  return (
    <svg viewBox="0 0 240 190" aria-hidden className={className}>
      {slats.map((slat, i) => (
        <path key={i} d={slat.d} fill={slat.fill} {...INK} />
      ))}
      <path
        d={`M${polar(cx, cy, 118, 204)}A118 118 0 0 1 ${polar(cx, cy, 118, 336.3)}`}
        {...THIN}
        stroke="var(--son)"
        strokeWidth={5}
      />
      <path
        d={`M${cx} ${cy}L${polar(cx, cy, 46, 204)}M${cx} ${cy}L${polar(cx, cy, 46, 336.3)}`}
        {...INK}
        stroke="var(--wood-deep)"
        strokeWidth={5}
      />
      <circle cx={cx} cy={cy} r="7" fill="var(--wood)" {...INK} />
      <g transform="rotate(-10 196 150)">
        <rect x="166" y="126" width="62" height="40" fill="var(--card)" {...INK} />
        <path d="M176 138h40M176 148h30" {...THIN} opacity="0.5" />
        <rect x="160" y="120" width="74" height="9" rx="4.5" fill="var(--wood)" {...INK} />
        <rect x="160" y="163" width="74" height="9" rx="4.5" fill="var(--wood)" {...INK} />
      </g>
      {[
        [108, 100, -8, 54, "var(--son)"],
        [60, 110, -22, 30, "var(--jade)"],
        [158, 104, 16, 34, "var(--ma-deep)"],
      ].map(([x, y, rot, size, fill]) => (
        <text
          key={String(x)}
          x={x}
          y={y}
          transform={`rotate(${rot} ${x} ${y})`}
          fontSize={size}
          fontWeight="800"
          textAnchor="middle"
          fontFamily="var(--font-display-family)"
          fill={String(fill)}
          stroke="var(--ink)"
          strokeWidth="1.5"
          paintOrder="stroke"
        >
          ?
        </text>
      ))}
    </svg>
  );
}

const CO_GANH_LAYOUT = [
  [1, 1, 1, 1, 1],
  [1, -1, -1, -1, 1],
  [0, -1, -1, -1, 1],
  [0, -1, -1, -1, 0],
  [0, 0, 0, 0, 0],
] as const;

export function CoGanhArt({ className }: ArtProps) {
  const id = useId();
  const at = (n: number) => 36 + 32 * n;
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <defs>
        <pattern
          id={id}
          width="26"
          height="200"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(3)"
        >
          <path d="M8 0v200M21 0v200" stroke="var(--wood-deep)" strokeWidth="1.4" opacity="0.28" />
        </pattern>
      </defs>
      <rect
        x="12"
        y="12"
        width="176"
        height="176"
        rx="14"
        fill="var(--board)"
        {...INK}
        strokeWidth={3.5}
      />
      <rect x="12" y="12" width="176" height="176" rx="14" fill={`url(#${id})`} />
      <g {...THIN} strokeWidth={2}>
        {[0, 1, 2, 3, 4].map((n) => (
          <path key={n} d={`M${at(0)} ${at(n)}H${at(4)}M${at(n)} ${at(0)}V${at(4)}`} />
        ))}
        <path d={`M${at(0)} ${at(0)}L${at(4)} ${at(4)}M${at(4)} ${at(0)}L${at(0)} ${at(4)}`} />
        <path d={`M${at(2)} ${at(0)}L${at(4)} ${at(2)}L${at(2)} ${at(4)}L${at(0)} ${at(2)}Z`} />
      </g>
      {CO_GANH_LAYOUT.flatMap((row, r) =>
        row.map((piece, c) =>
          piece === -1 ? null : (
            <g key={`${r}-${c}`}>
              <circle cx={at(c)} cy={at(r) + 2.5} r="11" fill="var(--ink)" opacity="0.5" />
              <circle
                cx={at(c)}
                cy={at(r)}
                r="11"
                fill={piece === 0 ? "var(--son)" : "var(--jade)"}
                {...INK}
                strokeWidth={2}
              />
              <path
                d={`M${at(c) - 6} ${at(r) - 4}c2-4 6-5 9-4`}
                {...THIN}
                stroke="var(--card)"
                opacity="0.7"
              />
            </g>
          ),
        ),
      )}
    </svg>
  );
}

/* ---- Small line icons in the same hand, for the menu ---- */

const ICON = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** A top-down playground plan. Red and teal distinguish the roles. */
export function PlaygroundArt({ formation }: { formation: Formation }) {
  const player = (x: number, y: number, red = false) => (
    <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
      <rect
        x="-16"
        y="-7"
        width="32"
        height="14"
        rx="7"
        {...INK}
        fill={red ? "var(--son)" : "var(--jade)"}
      />
      <circle r="10" {...INK} fill="var(--nghe)" />
      <path d="M-7 -3Q-3 -8 4 -6" {...THIN} stroke="var(--card)" />
    </g>
  );
  const arrow = (
    <path d="M126 57H185l-9 -8m9 8 -9 8" {...THIN} strokeWidth="3" stroke="var(--son)" />
  );
  return (
    <svg viewBox="0 0 320 116" className="mx-auto w-full max-w-sm" aria-hidden>
      <rect
        x="3"
        y="3"
        width="314"
        height="110"
        rx="20"
        {...THIN}
        fill="var(--ma)"
        fillOpacity=".22"
      />
      {formation === "pair" && (
        <>
          {player(94, 58, true)}
          {player(226, 58)}
          <path d="M130 58h60m-52 -8 -8 8 8 8m44 -16 8 8 -8 8" {...THIN} />
        </>
      )}
      {formation === "circle" && (
        <>
          <ellipse cx="160" cy="58" rx="89" ry="38" {...THIN} strokeDasharray="6 4" />
          {Array.from({ length: 8 }, (_, i) =>
            player(160 + 89 * Math.cos((i * Math.PI) / 4), 58 + 38 * Math.sin((i * Math.PI) / 4)),
          )}
          {player(160, 58, true)}
        </>
      )}
      {formation === "line" && (
        <>
          {[72, 116, 160, 204, 248].map((x) => player(x, 80))}
          {player(160, 30, true)}
        </>
      )}
      {formation === "teams" && (
        <>
          <path d="M160 8v100M40 58H280" {...THIN} strokeDasharray="5 4" />
          {[55, 95, 225, 265].map((x) => player(x, 58, x < 160))}
          <path d="M160 72V31l23 9 -23 10" {...INK} fill="var(--son)" />
        </>
      )}
      {formation === "race" && (
        <>
          <path d="M76 12v92M244 12v92M25 58h270" {...THIN} strokeDasharray="6 4" />
          {player(50, 35, true)}
          {player(50, 81)}
          <g transform="translate(0 -22)">{arrow}</g>
          <g transform="translate(0 24)">{arrow}</g>
        </>
      )}
      {formation === "river" && (
        <>
          <rect x="100" y="4" width="120" height="108" {...THIN} fill="var(--ho)" />
          {player(160, 85, true)}
          {player(67, 42)}
          {player(254, 80)}
          {arrow}
        </>
      )}
      {formation === "target" && (
        <>
          {player(65, 58, true)}
          <path d="M97 15v86" {...THIN} strokeDasharray="6 4" />
          {arrow}
          {[33, 22, 11].map((r) => (
            <circle
              key={r}
              cx="240"
              cy="58"
              r={r}
              {...INK}
              fill={r === 22 ? "var(--card)" : "var(--son)"}
            />
          ))}
        </>
      )}
      {formation === "snake" && (
        <>
          <path d="M62 83Q100 16 160 64T260 61" {...THIN} strokeWidth="5" />
          {[
            [62, 83],
            [91, 54],
            [131, 48],
            [167, 69],
            [209, 87],
            [255, 65],
          ].map(([x, y]) => player(x!, y!))}
          {player(212, 27, true)}
        </>
      )}
      {formation === "chase" && (
        <>
          {player(64, 57, true)}
          {arrow}
          {player(239, 28)}
          {player(277, 72)}
          {player(199, 92)}
        </>
      )}
      {formation === "hop" && (
        <>
          {player(48, 58, true)}
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <g
              key={n}
              transform={`translate(${88 + [0, 1, 1, 2, 3, 3, 4][n]! * 42} ${58 + [0, -1, 1, 0, -1, 1, 0][n]! * 21})`}
            >
              <rect width="42" height="42" x="-21" y="-21" fill="var(--card)" {...INK} />
              <text y="5" textAnchor="middle" fill="var(--ink)">
                {n + 1}
              </text>
            </g>
          ))}
        </>
      )}
      {formation === "kite" && (
        <>
          {player(77, 76, true)}
          <path d="M88 77Q185 90 222 50" {...THIN} />
          <svg x="186" y="6" width="72" height="103">
            <Kite />
          </svg>
        </>
      )}
      {formation === "rope" && (
        <>
          <path d="M60 57Q160 -29 260 57" {...THIN} strokeWidth="4" />
          {player(60, 57)}
          {player(160, 57, true)}
          {player(260, 57)}
        </>
      )}
      {formation === "solo" && (
        <>
          {player(100, 58, true)}
          <circle cx="166" cy="35" r="12" {...INK} fill="var(--son)" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${148 + i * 9} 95l9 -35`} {...THIN} strokeWidth="4" />
          ))}
        </>
      )}
    </svg>
  );
}

export function IconDinh({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <path d="M2 11c4-1 7-3 9-6h2c2 3 5 5 9 6M5.5 11v8.5h13V11M10 19.5V15h4v4.5" />
    </svg>
  );
}

export function IconBoard({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <path d="M7 6.5h10a5.5 5.5 0 0 1 0 11H7a5.5 5.5 0 0 1 0-11ZM7 6.5v11M17 6.5v11M7 12h10M10.3 6.5v11M13.7 6.5v11" />
    </svg>
  );
}

export function IconKite({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <path d="m12 2 7 8-7 9-7-9ZM12 2v17M5 10h14M12 19c-2 1.5 2 2 0 3.5" />
    </svg>
  );
}

export function IconFan({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <path d="M12 20 2.5 10.5a13 13 0 0 1 19 0ZM12 20 8 6.6M12 20l4-13.4M12 20V6" />
    </svg>
  );
}

export function IconDrum({ className, muted = false }: ArtProps & { muted?: boolean }) {
  return (
    <svg {...ICON} className={className}>
      <ellipse cx="12" cy="7" rx="8" ry="3" />
      <path d="M4 7v9c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 11l4 5.5 4-5.5 4 5.5 4-5.5" />
      {muted ? <path d="M3 3l18 18" strokeWidth={2.6} /> : null}
    </svg>
  );
}

export function IconPlayers({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <circle cx="8" cy="7" r="3" />
      <circle cx="17" cy="8" r="2.5" />
      <path d="M2.5 20c0-4 1.8-7 5.5-7s5.5 3 5.5 7M14 14c3.8-.8 7 1.4 7 5" />
    </svg>
  );
}

export function IconAge({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <path d="M12 21V9M12 14c-5 0-8-2.5-8-7 5 0 8 2.5 8 7ZM12 11c0-4.5 2.5-7 7-7 0 4.5-2.5 7-7 7Z" />
      <path d="M7 21h10" />
    </svg>
  );
}

export function IconClock({ className }: ArtProps) {
  return (
    <svg {...ICON} className={className}>
      <circle cx="12" cy="13" r="8.5" />
      <path d="M12 13V8M12 13l4 2M9 2h6" />
    </svg>
  );
}
