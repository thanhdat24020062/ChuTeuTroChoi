/**
 * Hand-drawn folk motifs for the "Sân đình tuổi thơ" world: flat colour, one ink outline, like a
 * Đông Hồ woodblock print. All decorative, so every drawing is hidden from screen readers.
 */
import { useEffect, useId, useRef, useState } from "react";
import { marbles, toss, shoot, origin, hoop, type Point } from "@/lib/yard-games";
import { isYardGame, type FolkGame } from "@/lib/folk-games";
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
export function TeuFan() {
  const paper = useId();
  const edge = "M-141 -112 A180 180 0 0 1 113 -140";
  return (
    <svg aria-hidden viewBox="0 0 720 960" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <radialGradient id={paper}>
          <stop stopColor="var(--card)" />
          <stop offset="1" stopColor="var(--ember-soft)" />
        </radialGradient>
      </defs>
      <g transform="translate(144 639)">
        <g className="teu-fan">
          <path d={edge + " L0 14 Z"} fill={`url(#${paper})`} {...INK} strokeWidth="5" />
          <path
            d="M-54 -43 A69 69 0 0 1 43 -54 L0 15Z"
            fill="var(--board)"
            {...INK}
            strokeWidth="4"
          />
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} transform={`rotate(${-51 + i * 9})`}>
              <path
                d="M0 0 L-6 -170 L5 -170 Z"
                fill="var(--wood-deep)"
                opacity={i % 2 ? 0.06 : 0.14}
              />
              <path d="M0 0 V-68" {...THIN} strokeWidth="4" />
              <path d="M0 -69 V-169" {...THIN} opacity=".18" />
            </g>
          ))}
          <path
            d={edge + " L101 -125 A161 161 0 0 0 -126 -100 Z"}
            fill="var(--son)"
            {...INK}
            strokeWidth="3"
          />
          <path
            d="M-134 -106 A171 171 0 0 1 107 -133"
            fill="none"
            stroke="var(--nghe)"
            strokeDasharray="3 10"
            strokeWidth="3"
          />
        </g>
      </g>
    </svg>
  );
}

/** The elbow overlaps the upper arm. The fist covers the other end of the forearm. */
export function TeuForearm() {
  const skin = useId();
  return (
    <svg aria-hidden viewBox="0 0 720 960" className="absolute inset-0 size-full">
      <defs>
        <radialGradient id={skin} cx=".48" cy=".42" r=".64">
          <stop stopColor="var(--teu-skin)" />
          <stop offset=".78" stopColor="var(--board)" />
          <stop offset="1" stopColor="var(--wood)" />
        </radialGradient>
      </defs>
      <path
        d="M76 566 C50 593 72 646 100 673 L172 644 Q157 602 143 577 Q115 544 76 566Z"
        fill={`url(#${skin})`}
        stroke="var(--wood-deep)"
        strokeWidth="5"
      />
    </svg>
  );
}

// Restore the shoulder, vest and hem behind the moving hand.
export function TeuArm() {
  const vest = useId();
  const skin = useId();
  return (
    <svg aria-hidden viewBox="0 0 720 960" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={skin} x1="0" y1=".2" x2=".9" y2=".5">
          <stop stopColor="var(--wood)" />
          <stop offset=".42" stopColor="var(--teu-skin)" />
          <stop offset="1" stopColor="var(--board)" />
        </linearGradient>
        <linearGradient id={vest} x1=".28" y1=".48" x2=".68" y2=".57">
          <stop stopColor="color-mix(in oklch, var(--son) 56%, var(--ink))" />
          <stop offset=".42" stopColor="var(--son)" />
          <stop offset="1" stopColor="color-mix(in oklch, var(--son) 78%, var(--ink))" />
        </linearGradient>
      </defs>
      {/* Rounded overlap keeps the background out of the moving wrist. */}
      <path
        d="M582 398 Q590 373 594 357 Q630 343 661 358 Q669 377 670 399"
        fill={`url(#${skin})`}
        stroke="var(--wood-deep)"
        strokeWidth="5"
      />
      <path
        d="M237 429 C151 434 93 504 68 583 Q57 635 119 635 L239 554Z"
        fill={`url(#${skin})`}
        {...INK}
        strokeWidth="5"
      />
      <path
        d="M233 426 Q210 591 139 698 Q159 727 200 735 L246 597 L280 495 L247 423Z"
        fill={`url(#${vest})`}
      />
      <path d="M146 683 Q171 712 211 717 L197 736 Q155 722 139 698Z" fill="var(--nghe)" />
      <path d="M233 431 Q210 591 139 698 Q159 727 196 736" {...INK} fill="none" strokeWidth="4" />
    </svg>
  );
}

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

/** The water rises over the cut edge of the puppet as he jumps. */
export function TeuSplash() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 720 960"
      className="teu-splash absolute inset-0 size-full pointer-events-none"
    >
      <path
        d="M90 907 Q142 860 87 798 Q166 805 181 841 Q192 796 150 759 Q235 770 260 808 Q340 790 386 811 Q456 747 480 783 Q448 801 460 823 Q564 753 593 767 Q554 799 555 835 Q613 801 638 829 Q573 860 630 907Z"
        fill="var(--ho)"
        {...INK}
        strokeWidth="5"
      />
      <path
        d="M155 838 Q205 868 277 836 M449 843 Q502 826 513 814"
        stroke="var(--card)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <g fill="var(--ho)" {...INK} strokeWidth="4">
        <circle cx="93" cy="741" r="15" />
        <circle cx="631" cy="730" r="13" />
        <circle cx="664" cy="774" r="8" />
      </g>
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

/** Place symbols and border carvings for the game atlas. */
const mapIcons: Record<string, [string, string]> = {
  "bit-mat-bat-de": [
    "M11 15L6 5L20 11H28L42 5L37 15L34 34L24 44L14 34Z",
    "M6 15H42V25H6ZM21 33H27",
  ],
  "nem-con": [
    "M25 8L42 22L25 37L8 22Z",
    "M25 8L27 22H8ZM42 22L25 37L27 22ZM24 37L18 44M26 37L30 44M16 14Q4 9 8 3",
  ],
  "danh-quay": [
    "M10 13Q24 -4 38 13V22L24 41L10 22Z",
    "M10 13H38V21H10ZM13 31Q-7 39 18 42M32 40Q51 36 35 30",
  ],
  "rong-ran-len-may": [
    "M8 12Q0 34 32 27Q41 39 10 39Q46 51 42 26Q40 17 21 20L19 9Z",
    "M4 12a9 9 0 1 1 18 0a9 9 0 1 1 -18 0M16 9v2M20 15l9 2",
  ],
  "meo-duoi-chuot": [
    "M6 26L7 5L18 14H30L41 5L42 26Q41 42 24 42Q7 42 6 26Z",
    "M13 23l4 2m14 0l4-2M21 31h6M12 32H2M36 32h10",
  ],
  "tha-dieu": ["M26 33Q34 46 18 39T4 44M26 3L43 15L26 35L9 15Z", "M26 3V15H9ZM43 15H26V35Z"],
  "co-ganh": [
    "M5 5H43V43H5ZM5 5L43 43M43 5L5 43M24 5V43M5 24H43",
    "M9 24a5 5 0 1 1 10 0a5 5 0 1 1 -10 0M29 24a5 5 0 1 1 10 0a5 5 0 1 1 -10 0",
  ],
  "nhay-bao-bo": [
    "M6 7L19 11L27 6L42 11L35 23L39 41Q24 46 9 41L12 23Z",
    "M10 18L38 20M20 29L28 37M20 37L28 29",
  ],
  "cuop-co": [
    "M12 44V5M12 6Q20 2 29 8T44 8L40 28Q36 34 26 27T12 27Z",
    "M20 17a6 6 0 1 0 12 0a6 6 0 1 0 -12 0",
  ],
  "nhay-lo-co": ["M16 4H32V44H16ZM7 16H41V30H7ZM24 16V30", "M20 37a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"],
  "choi-chuyen": [
    "M20 45L4 13M24 45L15 8M27 44L28 25M30 45L42 22",
    "M23 11a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
  ],
  "nhay-day": [
    "M11 11C-12 53 59 53 37 11C56 48 -9 48 11 11",
    "M8 19L14 3L20 6L14 22ZM40 19L34 3L28 6L34 22Z",
  ],
};
export function MapEmblem({ id, className }: ArtProps & { id: string }) {
  const icon = mapIcons[id];
  if (icon)
    return (
      <svg aria-hidden viewBox="0 0 48 48" className={className}>
        <g {...INK}>
          <path d={icon[0]} fill="var(--nghe)" />
          <path d={icon[1]} fill="var(--son)" />
        </g>
      </svg>
    );
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={className}>
      {id === "di-ca-kheo" ? (
        <g {...INK}>
          <path d="M14 42L19 6M31 42L36 6" stroke="var(--wood-deep)" strokeWidth="5" />
          <path d="M7 25H17V30H7ZM23 19H34V24H23Z" fill="var(--nghe)" />
          <path d="M16 13h6M33 12h6" stroke="var(--son)" />
        </g>
      ) : id === "o-an-quan" ? (
        <g {...INK}>
          <rect x="2" y="11" width="44" height="26" rx="12" fill="var(--nghe)" />
          <path d="M12 12v24m8-24v24m8-24v24m8-24v24M12 24h24" {...THIN} />
          {[8, 40].map((x) => (
            <circle key={x} cx={x} cy="24" r="3.3" fill="var(--son)" strokeWidth={1.4} />
          ))}
          {[16, 24, 32].map((x) => (
            <path key={x} d={`M${x} 18v.2m0 12v.2`} strokeWidth="4" />
          ))}
        </g>
      ) : (
        <g {...INK}>
          <path d="M3 24Q24 19 45 24" fill="none" strokeWidth="8" />
          <path
            d="M3 24Q24 19 45 24"
            fill="none"
            stroke="var(--nghe)"
            strokeWidth="4"
            strokeDasharray="3 3"
          />
          <path d="M22 20L13 9L9 14L23 24L15 37L24 33L29 40L28 23L39 14L32 10Z" fill="var(--son)" />
          <circle cx="24" cy="22" r="5" fill="var(--son)" />
        </g>
      )}
    </svg>
  );
}

export function AtlasPaper({
  land,
}: {
  land: { rings: string[]; hoangSa: number[][]; truongSa: number[][] };
}) {
  const waves = useId(),
    rice = useId();
  return (
    <svg viewBox="0 0 560 560" aria-hidden className="absolute inset-0 size-full overflow-visible">
      <defs>
        <pattern id={waves} width="56" height="38" patternUnits="userSpaceOnUse">
          <path
            d="M0 9Q14 -3 28 9T56 9M0 14Q14 2 28 14T56 14M0 30Q14 42 28 30T56 30"
            {...THIN}
            stroke="var(--jade)"
            opacity=".15"
          />
        </pattern>
        <pattern id={rice} width="37" height="29" patternUnits="userSpaceOnUse">
          <rect width="37" height="29" fill="color-mix(in oklch,var(--ma) 62%,var(--nghe))" />
          <path d="M11 14l6 6 5-9m-5 9v-9" {...THIN} stroke="var(--ma-deep)" opacity=".4" />
        </pattern>
      </defs>
      <rect width="560" height="560" fill="var(--jade-soft)" />
      <rect
        className="atlas-water"
        x="-135"
        y="-95"
        width="830"
        height="760"
        fill={`url(#${waves})`}
      />
      <circle
        cx="176"
        cy="281"
        r="242"
        {...THIN}
        stroke="var(--jade)"
        strokeDasharray="2 12"
        opacity=".22"
      />
      <path d={land.rings.join("")} fill={`url(#${rice})`} {...INK} strokeWidth="2.2" />
      <g fill="var(--ma-deep)" stroke="var(--ink)" strokeWidth="1.3">
        {[...land.hoangSa, ...land.truongSa].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3" />
        ))}
      </g>
      <g textAnchor="middle" fill="var(--ink)" fontWeight="700" fontSize="20">
        <text x="407" y="299">
          QĐ. Hoàng Sa
        </text>
        <text x="397" y="543">
          QĐ. Trường Sa
        </text>
        <text x="485" y="204" fill="var(--jade)" fontSize="20" letterSpacing="2">
          BIỂN ĐÔNG
        </text>
      </g>
      <svg className="atlas-cloud" x="471" y="243" width="84" height="46" opacity=".85">
        <Cloud />
      </svg>
      <svg className="atlas-cloud" x="127" y="211" width="100" height="50" opacity=".8">
        <Cloud />
      </svg>
    </svg>
  );
}

export function MapLeader({
  x,
  y,
  toX,
  toY,
  active,
}: {
  active: boolean;
  x: number;
  y: number;
  toX: number;
  toY: number;
}) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 100 100"
      aria-hidden
    >
      <line
        x1={x}
        y1={y}
        x2={toX}
        y2={toY}
        stroke={active ? "var(--son)" : "var(--ink)"}
        strokeWidth={active ? ".54" : ".28"}
        opacity={active ? 1 : 0.68}
      />
      {active && (
        <circle
          className="atlas-ripple"
          cx={x}
          cy={y}
          r="1.9"
          stroke="var(--son)"
          fill="none"
          strokeWidth=".45"
        />
      )}
      <circle
        cx={x}
        cy={y}
        r={active ? "1.25" : ".83"}
        fill="var(--son)"
        stroke="var(--card)"
        strokeWidth=".45"
      />
    </svg>
  );
}
export function LegendBorder() {
  return (
    <svg
      viewBox="0 0 560 560"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden
    >
      <rect
        x="8"
        y="8"
        width="544"
        height="544"
        rx="19"
        {...THIN}
        stroke="var(--wood)"
        strokeDasharray="6 5"
      />
      <g transform="translate(381 9)">
        <RiverDragon />
      </g>
      <g
        transform="translate(501 490) scale(.92)"
        textAnchor="middle"
        fontWeight="900"
        fontSize="17"
        fill="var(--ink)"
      >
        <circle r="35" {...INK} fill="var(--card)" />
        <circle r="29" {...THIN} strokeDasharray="2 5.6" />
        <path d="M-27 0L0 -7L27 0L0 7Z" {...INK} fill="var(--nghe)" />
        <g className="atlas-needle">
          <path d="M0 -30L8 0H-8Z" {...INK} fill="var(--son)" />
          <path d="M0 30L-8 0H8Z" {...INK} fill="var(--jade)" />
          <circle r="4" {...INK} fill="var(--card)" />
        </g>
        <text y="-39">B</text>
        <text y="53">N</text>
        <text x="-45" y="6">
          T
        </text>
        <text x="45" y="6">
          Đ
        </text>
      </g>
      <g transform="translate(133 535) scale(.8)" {...INK}>
        <g className="atlas-lotus">
          <path d="M-69 -5Q-24 3 0 -6Q26 0 58 -6Q48 17 0 12Q-39 17 -69 -5Z" fill="var(--ma-deep)" />
          {[-55, -30, 0, 30, 55].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 4Q-24 -14 0 -49Q24 -14 0 4Z"
              fill={a === 0 ? "var(--son)" : "var(--ember-soft)"}
            />
          ))}
          {[-17, -6, 6, 17].map((x, i) => (
            <ellipse
              key={x}
              cx={x}
              cy={i === 1 || i === 2 ? -16 : -10}
              rx="6"
              ry="9"
              fill="var(--card)"
            />
          ))}
          <path d="M-34 -16Q-7 -16 0 0Q7 -16 34 -16Q20 12 0 8Q-20 12 -34 -16Z" fill="var(--son)" />
        </g>
        <path
          className="atlas-foam"
          d="M-70 18q14 -9 28 0t28 0t28 0t28 0t28 0"
          {...THIN}
          strokeWidth="4"
          stroke="var(--jade)"
        />
      </g>
    </svg>
  );
}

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

// The trunk stays rooted. Each leafy bough carries its own hanging roots.
export function Banyan({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 220 240" aria-hidden className={className}>
      <path
        d="M53 237Q88 229 91 199Q96 149 43 120L55 107Q88 118 101 143L94 86H124L120 143Q140 115 178 111L181 123Q121 150 128 201Q132 224 170 237L124 234L107 239L88 234Z"
        fill="var(--wood)"
        {...INK}
      />
      <path
        d="M77 233Q110 220 101 165M100 235Q117 199 110 161M147 234Q120 222 118 183Q117 151 145 136"
        {...THIN}
        stroke="var(--wood-deep)"
        strokeWidth={4}
      />
      <path
        d="M83 234Q104 222 105 196M123 209Q125 224 139 232"
        {...THIN}
        stroke="var(--board)"
        strokeWidth={3}
      />
      <g className="banyan-crown">
        <path
          d="M23 111Q1 75 42 61Q36 32 75 29Q85 2 119 17Q158 2 167 45Q205 44 199 87L179 120L98 139Z"
          {...INK}
          fill="var(--ma-deep)"
        />
        {[
          [18, 86, 1],
          [128, 77, 0.94],
          [68, 47, 1.12],
          [75, 103, 0.83],
        ].map(([x, y, scale], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
            <g className="banyan-bough" style={{ animationDelay: -i * 0.46 + "s" }}>
              {i < 2 && (
                <g className="banyan-roots" style={{ animationDelay: -i * 0.7 + "s" }}>
                  <path
                    d="M19 44C12 77 27 78 19 109M30 50Q34 74 27 90M43 48C35 87 51 96 43 128M54 45Q62 85 55 103"
                    {...THIN}
                    stroke="var(--wood)"
                    strokeWidth={2.8}
                  />
                  <path
                    d="M23 50Q21 82 28 84M43 96Q40 110 38 113M56 67Q51 78 52 90"
                    {...THIN}
                    stroke="var(--wood-deep)"
                  />
                </g>
              )}
              <path
                d="M5 52C-14 50 -14 19 4 16Q7 -9 29 -6C38 -24 68 -17 70 3C96 1 101 30 82 39Q83 59 60 58Q43 77 25 58Q13 64 5 52Z"
                fill="var(--ma-deep)"
                {...INK}
              />
              <path
                d="M-3 26Q0 15 10 16Q14 -4 32 0Q49 -21 64 3Q85 6 84 19Q64 12 57 30Q38 20 30 38Q15 21 -3 32Z"
                fill="color-mix(in oklch, var(--ma) 58%, var(--ma-deep))"
              />
              <path
                d="M15 23Q17 11 29 13Q26 23 15 23ZM32 13Q44 7 50 20Q39 23 32 13ZM54 44Q58 30 71 32Q68 44 54 44Z"
                fill="var(--ma)"
              />
              <path d="M6 42Q13 51 20 43M34 49Q42 58 49 50" {...THIN} opacity=".56" />
            </g>
          </g>
        ))}
      </g>
      <path
        d="M49 238Q35 231 39 219Q51 221 55 234Q54 213 67 211L62 236M158 235Q160 217 173 216L169 230Q180 220 188 228L175 238Z"
        fill="var(--ma)"
        {...INK}
      />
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
      <g
        className="bamboo-leaves"
        style={{ transformOrigin: x + "px " + (top + 17) + "px", animationDelay: -x / 32 + "s" }}
      >
        <path
          transform={`translate(${x} ${top + 14})`}
          {...THIN}
          fill="var(--ma-deep)"
          d="M0 0Q-11 -23 -24 -18Q-13 -4 0 0Q9 -21 24 -20Q19 -6 0 0Z"
        />
        <path
          d={`M${x} ${top + 8}c-16-10-26-6-30 2 12 6 22 4 30-2ZM${x} ${top + 20}c16-12 28-8 32 0-12 8-24 6-32 0Z`}
          fill="var(--ma-deep)"
          {...INK}
          strokeWidth={2}
        />
      </g>
      <g transform={`translate(${x} ${top + 68}) scale(${tilt > 0 ? 1 : -1} 1)`}>
        <path
          className="bamboo-leaves"
          d="M0 0Q9 -21 30 -18Q22 -4 0 0Q19 -5 31 10Q12 12 0 0Z"
          fill="var(--ma)"
          {...INK}
          strokeWidth={1.8}
        />
      </g>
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

function KiteRibbon() {
  return (
    <g transform="translate(50 99)" {...INK} fill="none">
      <g className="kite-tail">
        <path d="M0 0C1 18 -30 19 -21 40" strokeWidth="3" />
        <path d="M-18 20L-37 18L-30 33L-18 20L1 18L-4 33Z" fill="var(--son)" />
        <g transform="translate(-21 40)">
          <g className="kite-tail">
            <path d="M0 0C11 26 65 5 51 -9C39 -21 18 12 37 37" strokeWidth="3" />
            <path d="M33 25L16 16L16 34L33 25L46 13L49 30Z" fill="var(--nghe)" />
            <g transform="translate(37 37)">
              <g className="kite-tail">
                <path d="M0 0C15 19 -1 27 -16 36" strokeWidth="3" />
                <path d="M-16 36Q-32 41 -42 34L-38 46L-50 51Q-28 53 -16 36Z" fill="var(--son)" />
                <path d="M-16 36Q-15 53 -32 60L-20 61L-18 70Q-4 50 -16 36Z" fill="var(--jade)" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

export function Kite({ className, ribbon = false }: ArtProps & { ribbon?: boolean }) {
  return (
    <svg viewBox="0 0 100 150" aria-hidden className={className}>
      {ribbon ? (
        <KiteRibbon />
      ) : (
        <path
          d="M50 100c-12 14 12 22 0 36-6 6 4 10 2 14"
          {...THIN}
          stroke="var(--son)"
          strokeWidth={3}
        />
      )}
      <path d="M50 6 88 50 50 100 12 50Z" fill="var(--nghe)" {...INK} />
      <path d="M50 6 88 50H50Z" fill="var(--son)" {...INK} />
      <path d="M50 100 12 50h38Z" fill="var(--ho)" {...INK} />
      {!ribbon && (
        <path
          d="m44 116 12 6-12 4ZM58 132l-12 5 12 5Z"
          fill="var(--son)"
          {...INK}
          strokeWidth={1.6}
        />
      )}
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
    <svg aria-hidden className={className} height="20" width="100%">
      <defs>
        <pattern id={id} width="36" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M0 10Q9 0 18 10T36 10"
            fill="none"
            stroke="var(--jade)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect className="river-stitch" x="-36" width="150%" height="20" fill={`url(#${id})`} />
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

const flock = [
  "translate(4 32) scale(.62)",
  "translate(54 3) scale(.89)",
  "translate(101 46) scale(.49)",
];

export function Swallows() {
  const sky = useRef<SVGSVGElement>(null);
  const [flapping, setFlapping] = useState<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = typeof IntersectionObserver === "undefined";
    let last = -1;
    // Deal one bird at a time, with a fresh order on each pass through the flock.
    let remaining: number[] = [];
    function next() {
      if (!remaining.length) remaining = flock.map((_, i) => i);
      const choices = remaining.filter((i) => i !== last);
      const bird = choices[Math.floor(Math.random() * choices.length)] ?? remaining[0]!;
      remaining = remaining.filter((i) => i !== bird);
      last = bird;
      setFlapping(bird);
      timer = window.setTimeout(() => {
        setFlapping(null);
        timer = window.setTimeout(next, 1600 + Math.random() * 3200);
      }, 750);
    }
    function sync() {
      window.clearTimeout(timer);
      setFlapping(null);
      if (visible && !document.hidden && !reduced.matches)
        timer = window.setTimeout(next, 700 + Math.random() * 1400);
    }
    const observer = visible
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          sync();
        });
    observer?.observe(sky.current!);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <svg
      ref={sky}
      viewBox="0 0 150 76"
      aria-hidden
      className="sky-birds pointer-events-none absolute left-[21%] top-2 w-24 overflow-visible sm:w-20 md:w-24 lg:w-32"
    >
      {flock.map((t, i) => (
        <g
          key={t}
          transform={t}
          data-flapping={flapping === i ? "true" : undefined}
          fill="var(--ink)"
        >
          <g className="swallow">
            <path className="wing-left" d="M42 24Q29 6 0 6Q23 15 37 29L42 28Z" />
            <path className="wing-right" d="M40 23Q53 4 83 0Q60 9 46 29L40 28Z" />
            <path d="M36 27Q36 17 41 17Q46 16 47 28L60 43L42 34L25 46Z" />
            <path d="M37 24L45 26L42 31Z" fill="var(--son)" />
          </g>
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
  if (isYardGame(path.slice(1)))
    return <OutdoorArt id={path.slice(1)} className={className ?? ""} />;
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
          <g
            key={i}
            transform={`translate(${300 * t} ${4 + 100 * t * (1 - t)}) rotate(${18 - 36 * t})`}
          >
            <path
              className="yard-pennant"
              style={{ animationDelay: -i * 0.18 + "s" }}
              d="M-11 0h22L0 22Z"
              {...INK}
              strokeWidth="1.7"
              fill={["var(--son)", "var(--nghe)", "var(--jade)", "var(--ma)"][i % 4]}
            />
          </g>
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

/** A shared 600 by 340 playing field keeps mouse and touch aim in the same space. */
function GlassBall({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={r * 0.78} rx={r} ry={r * 0.44} fill="var(--ink)" opacity=".2" />
      <circle {...INK} fill={color} r={r} />
      <path
        d={`M${-r * 0.8} 0Q0 ${r} ${r * 0.81} ${-r * 0.27}Q0 ${r * 1.7} ${-r * 0.8} 0`}
        fill="var(--card)"
        opacity=".52"
      />
      <circle cx={-r * 0.39} cy={-r * 0.45} r={r * 0.2} fill="var(--card)" />
    </g>
  );
}
export function YardShot({
  marble,
  round,
  angle,
  power,
  progress,
  aim,
}: {
  marble: boolean;
  round: number;
  angle: number;
  power: number;
  progress: number | null;
  aim: ((p: Point) => void) | undefined;
}) {
  const shot = shoot(round, angle, power),
    ring = hoop(round),
    flight = toss(round, angle, power);
  const t = progress ?? 0,
    advance = 1 - (1 - t) ** 2;
  const p = marble
    ? { x: origin.x + (shot.x - origin.x) * advance, y: origin.y + (shot.y - origin.y) * advance }
    : flight.at(t * flight.duration);
  return (
    <svg
      className={
        "block w-full rounded-2xl border-2 border-ink " + (aim && marble ? "cursor-crosshair" : "")
      }
      viewBox="0 0 600 340"
      role="img"
      aria-label={marble ? "Bãi bi với ba đích màu" : "Quả còn và vòng trên cây nêu"}
      onClick={(e) => {
        if (!marble || !aim) return;
        const rect = e.currentTarget.getBoundingClientRect();
        aim({
          x: ((e.clientX - rect.left) * 600) / rect.width,
          y: ((e.clientY - rect.top) * 340) / rect.height,
        });
      }}
    >
      {marble ? (
        <>
          <rect width="600" height="340" fill="var(--background)" />
          <rect width="600" height="340" fill="var(--nghe)" opacity=".28" />
          {Array.from({ length: 42 }, (_, i) => (
            <path key={i} d={`M${(i * 157) % 589} ${(i * 27) % 337}l8 -2`} {...THIN} opacity=".2" />
          ))}
          <ellipse
            cx="300"
            cy="116"
            rx="224"
            ry="99"
            strokeDasharray="10 7"
            {...INK}
            fill="var(--ma)"
            fillOpacity=".28"
            stroke="var(--wood)"
          />
          <path d="M18 276H582" {...INK} stroke="var(--son)" strokeDasharray="12 7" />
          {marbles(round).map((b) => (
            <g
              key={b.score}
              transform={progress === 1 && b.score === shot.score ? "translate(0 -14)" : undefined}
            >
              <GlassBall
                x={b.x}
                y={b.y}
                r={b.r}
                color={["", "var(--jade)", "var(--son)", "var(--ma-deep)"][b.score]!}
              />
              <text
                x={b.x}
                y={b.y + 7}
                textAnchor="middle"
                fontWeight="900"
                fontSize="21"
                fill="var(--card)"
              >
                {b.score}
              </text>
            </g>
          ))}
          {progress === null && (
            <line
              {...INK}
              strokeWidth="4"
              strokeDasharray="3 10"
              x1="300"
              y1="301"
              x2={origin.x + (shot.x - origin.x) * 0.33}
              y2={origin.y + (shot.y - origin.y) * 0.33}
            />
          )}
          <GlassBall x={p.x} y={p.y} r={13} color="var(--ho)" />
        </>
      ) : (
        <>
          <g transform="scale(2.1)">
            <Landscape id="nem-con" />
          </g>
          {child(48, 211, "reach", 0, false, 1)}
          <g {...INK} transform={`translate(${ring.x} ${ring.y})`}>
            <path d={`M-5 30H5V${301 - ring.y}H-5Z`} fill="var(--wood)" />
            <circle r="34" fill="none" strokeWidth="13" />
            <circle r="34" fill="none" stroke="var(--son)" strokeWidth="9" />
            <circle
              r="34"
              fill="none"
              stroke="var(--nghe)"
              strokeWidth="8"
              strokeDasharray="10 12"
            />
            <path d="M-25 24l-11 43 10-9 6 7 4-32M25 24l11 43-10-9-6 7-4-32" fill="var(--son)" />
          </g>
          {progress === null &&
            Array.from({ length: 7 }, (_, i) => {
              const dot = flight.at((flight.duration * i) / 18);
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r="3.3"
                  fill="var(--ink)"
                  opacity={1 - i * 0.105}
                />
              );
            })}
          <g transform={`translate(${p.x} ${p.y}) rotate(${t * 640})`}>
            <svg x="-21" y="-21" width="42" height="42">
              <MapEmblem id="nem-con" />
            </svg>
          </g>
        </>
      )}
    </svg>
  );
}
export function TopArt({ progress, score }: { progress: number; score: number | null }) {
  const spinning = score !== null && progress < 1;
  // Project marks on the curved body and lid from the same decelerating rotation.
  const turns = 7 + (score ?? 0);
  const angle = turns * (1 - (1 - progress) ** 1.65) * 2 * Math.PI;
  const sway = Math.sin(progress * Math.PI * 7) * (2 + progress ** 3 * 8);
  const tip = score !== null && score < 4 ? 54 * progress ** 9 : 0;
  return (
    <svg
      viewBox="0 0 600 315"
      className="w-full overflow-hidden rounded-2xl border-2 border-ink"
      aria-label="Con quay gỗ"
      role="img"
    >
      <g transform="scale(2)">
        <Landscape id="danh-quay" />
      </g>
      <ellipse
        cx="300"
        cy="242"
        rx="180"
        ry="54"
        fill="var(--nghe)"
        strokeDasharray="9 8"
        {...INK}
      />
      <ellipse cx="300" cy="249" rx="60" ry="11" fill="var(--wood-deep)" opacity=".5" />
      {spinning && (
        <g {...THIN} fill="none" stroke="var(--wood)" opacity={1 - progress}>
          {[0, 1].map((i) => (
            <ellipse
              key={i}
              cx="300"
              cy="247"
              rx={105 + i * 28}
              ry={23 + i * 10}
              strokeWidth="4"
              strokeDasharray="80 30 22 64"
              strokeDashoffset={-angle * 12 + i * 74}
            />
          ))}
        </g>
      )}
      <g
        transform={`translate(300 247) rotate(${tip + sway}) scale(1 ${1 - Math.abs(sway) * 0.002})`}
      >
        <g {...INK} strokeWidth="4">
          <path d="M-9 -55H9L4 0H-4Z" fill="var(--card)" />
          <path d="M-83 -123L-16 -21Q0 -14 16 -21L83 -123V-150H-83Z" fill="var(--wood)" />
          <path d="M-72 -110Q0 -78 72 -110L52 -77Q0 -56 -52 -77Z" fill="var(--son)" />
          {Array.from({ length: 10 }, (_, i) => {
            const a = angle + (i * Math.PI) / 5;
            const front = Math.cos(a);
            if (front <= 0) return null;
            const x = Math.sin(a);
            return (
              <g key={i}>
                <path
                  d={`M${48 * x} ${-69 + 13 * front}L${20 * x} ${-26 + 5 * front}`}
                  stroke="var(--wood-deep)"
                  opacity=".5"
                  strokeWidth={3 * front}
                />
                <path
                  transform={`translate(${60 * x} ${-94 + 20 * front}) scale(${front} 1) skewX(${-21 * x})`}
                  d="M0 -11L8 0L0 11L-8 0Z"
                  stroke="none"
                  fill={i % 2 ? "var(--card)" : "var(--nghe)"}
                />
              </g>
            );
          })}
          <ellipse cy="-150" rx="83" ry="37" fill="var(--nghe)" />
          <ellipse cy="-150" rx="60" ry="23" fill="var(--son)" />
          <g transform="translate(0 -150) scale(1 .4)">
            <g transform={`rotate(${(-angle * 180) / Math.PI})`}>
              <circle cx="48" r="6" fill="var(--card)" stroke="none" />
              <path d="M0 -54L15 -17L54 -4L15 11L2 54L-14 13L-55 1L-14 -14Z" fill="var(--nghe)" />
            </g>
          </g>
          <path d="M-11 -148V-202Q0 -212 11 -202V-148Z" fill="var(--wood)" />
          {!spinning && score === null && (
            <path
              d="M-80 -130Q0 -97 80 -130M-76 -120Q0 -84 76 -120Q158 -72 256 -145"
              {...THIN}
              stroke="var(--card)"
              strokeWidth="7"
            />
          )}
        </g>
      </g>
    </svg>
  );
}
export function DragonLine({ hand, tail }: { hand: number; tail: number }) {
  return (
    <svg
      viewBox="0 0 600 335"
      role="img"
      aria-label="Thầy thuốc giơ tay bắt đuôi rồng"
      className="w-full rounded-2xl border-2 border-ink"
    >
      <g transform="scale(2.1)">
        <Landscape id="rong-ran-len-may" />
      </g>
      <g transform={`translate(300 30) scale(${hand} 1)`}>
        {child(0, 0, "reach", 2, false, 1.2)}
        <path d="M60 16H129V4L167 29L129 55V42H60Z" {...INK} fill="var(--son)" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g
          key={i}
          className="yard-tail"
          style={{ transform: `translateX(${tail * i * i * 10}px)` }}
        >
          {child(300 + Math.sin(i * 1.57) * 63, 117 + 31 * i, "hold", i % 3, false, 0.97)}
          {i === 4 && <path d="M313 279l39 -8 -13 14 14 10 -40 -5Z" {...INK} fill="var(--son)" />}
        </g>
      ))}
    </svg>
  );
}

export function PuppetPond({ className }: { className?: string }) {
  const glints = useId();
  return (
    <svg aria-hidden className={className} viewBox="0 0 800 120" preserveAspectRatio="none">
      <defs>
        <pattern id={glints} width="112" height="49" patternUnits="userSpaceOnUse">
          <path
            d="M0 10q14 -8 28 0t28 0t28 0t28 0M12 20h27m21 16h31"
            {...THIN}
            stroke="var(--card)"
            opacity=".5"
          />
          <path d="M0 34q14 -6 28 0t28 0" {...THIN} stroke="var(--jade)" opacity=".5" />
        </pattern>
      </defs>
      <rect width="800" height="120" fill="var(--ho)" />
      <rect x="-112" width="1024" height="120" className="pond-current" fill={`url(#${glints})`} />
    </svg>
  );
}
export function LuckyCarp({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 165 109" className={className} aria-hidden>
      <g {...INK}>
        <path d="M51 54Q82 -2 123 18L95 47M74 71Q91 105 122 86L99 64" fill="var(--nghe)" />
        <g className="carp-tail">
          <path d="M43 58Q23 21 5 26L16 55L4 93Q25 97 43 58Z" fill="var(--son)" />
          <path d="M12 37L32 58L14 81" {...THIN} stroke="var(--nghe)" strokeWidth="5" />
        </g>
        <path
          d="M33 57Q70 12 121 31Q138 35 149 52L158 57L148 61Q136 81 107 84Q71 90 33 57Z"
          fill="var(--son)"
        />
        <path
          d="M114 30Q85 56 112 83Q141 78 148 61L157 57L148 51Q139 35 114 30Z"
          fill="var(--nghe)"
        />
        {[51, 70, 89].map((x, i) => (
          <path
            key={x}
            d={`M${x + 7} ${i ? 42 : 50}q-15 10 0 20`}
            fill="none"
            stroke="var(--nghe)"
            strokeWidth="5"
          />
        ))}
        <path d="M95 66Q66 57 63 77L77 74L71 89Q92 86 95 66Z" fill="var(--nghe)" />
        <circle cx="128" cy="49" r="11" fill="var(--card)" />
        <circle cx="131" cy="50" r="5" fill="var(--ink)" />
        <path d="M151 61Q125 55 138 73T121 86" {...THIN} />
      </g>
    </svg>
  );
}
export function WaterStage({ scene, beat }: { scene: number; beat: number }) {
  return (
    <svg viewBox="0 0 800 430" aria-hidden className="absolute inset-0 size-full">
      <rect width="800" height="430" fill="var(--jade-soft)" />
      <circle cx="145" cy="95" r="72" fill="var(--nghe)" />
      <svg x="36" y="55" width="153" height="60" className="pond-drift">
        <Cloud />
      </svg>
      <svg x="585" y="11" width="163" height="80" className="pond-drift">
        <Cloud />
      </svg>
      <path d="M0 145Q96 64 191 150T369 144L603 104L800 146V304H0Z" {...THIN} fill="var(--ma)" />
      <svg x="-35" y="88" width="197" height="207">
        <Banyan />
      </svg>
      <svg x="646" y="88" width="191" height="207">
        <Bamboo />
      </svg>
      <g {...INK} strokeWidth="3">
        <rect x="161" y="151" width="478" height="146" fill="var(--wood-deep)" />
        <path d="M195 154H605V291H195Z" fill="var(--ink)" />
        {Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            d={`M${203 + 15.7 * i} 163v126`}
            stroke="var(--wood)"
            opacity=".6"
            strokeWidth="8"
          />
        ))}
        {[159, 241, 544, 626].map((x) => (
          <g key={x}>
            <rect x={x} y="135" width="16" height="171" fill="var(--son)" />
            <rect x={x - 4} y="267" width="24" height="24" fill="var(--nghe)" />
          </g>
        ))}
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={i ? "translate(400 7) scale(.65 .72) translate(-400 0)" : "translate(0 56)"}
          >
            <path
              d="M101 64Q181 84 265 21H535Q619 84 699 64Q647 122 581 118H219Q153 122 101 64Z"
              fill="var(--son)"
            />
            <path
              d="M117 76Q175 107 232 105H568Q625 107 683 76"
              fill="none"
              stroke="var(--nghe)"
              strokeWidth="8"
            />
            <path
              d="M222 76H578M258 51H542M304 22l-51 82M357 22l-16 82M443 22l16 82M496 22l51 82"
              fill="none"
            />
            <rect x="254" y="13" width="292" height="15" rx="7" fill="var(--wood)" />
            <path d="M276 18Q229 18 237 0M524 18Q571 18 563 0" fill="none" strokeWidth="8" />
          </g>
        ))}
        <rect x="297" y="130" width="206" height="55" rx="12" fill="var(--nghe)" />
        <rect x="303" y="136" width="194" height="43" rx="9" fill="var(--son)" />
        <text
          x="400"
          y="167"
          textAnchor="middle"
          fontSize="27"
          stroke="none"
          fontWeight="900"
          fill="var(--card)"
        >
          THỦY ĐÌNH
        </text>
        {[205, 595].map((x) => (
          <g key={x} transform={`translate(${x} 207)`}>
            <g className="pond-lamp">
              <path d="M0 -38V51" strokeWidth="5" stroke="var(--nghe)" />
              <ellipse rx="22" ry="26" fill="var(--son)" />
              <ellipse rx="10" ry="26" stroke="var(--nghe)" fill="none" />
              <path d="M-11 -26H11M-11 26H11" strokeWidth="6" />
            </g>
          </g>
        ))}
      </g>
      <svg y="281" width="800" height="149">
        <PuppetPond />
      </svg>
      {scene === 2 &&
        [false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? "translate(800 0) scale(-1 1)" : undefined}>
            <g key={beat} className={beat ? "dragon-accent" : ""}>
              <g className="pond-dragon">
                {[0, 1, 2, 3].map((i) => (
                  <g
                    key={i}
                    transform={`translate(${199 + 35 * i} ${314 + 4 * i}) scale(${0.74 - i * 0.07})`}
                  >
                    <g className="dragon-hump" style={{ animationDelay: -i * 0.26 + "s" }}>
                      <path d="M-43 14Q0 -77 43 14Q0 2 -43 14Z" {...INK} fill="var(--ma-deep)" />
                      <path d="M-19 -21L-7 -48L6 -30L24 -46L18 -17Z" {...INK} fill="var(--nghe)" />
                    </g>
                  </g>
                ))}
                <g transform="translate(80 209) scale(.86)">
                  <RiverDragon />
                </g>
                {[0, 1, 2].map((i) => (
                  <path
                    key={i}
                    d={`M125 265Q${43 - i * 16} ${125 - i * 20} ${68 - i * 23} 339`}
                    {...THIN}
                    className="pond-jet"
                    stroke="var(--jade-soft)"
                    strokeWidth="6"
                    strokeDasharray="13 9"
                  />
                ))}
              </g>
            </g>
          </g>
        ))}
    </svg>
  );
}

function RiverDragon() {
  return (
    <g {...INK}>
      <g className="atlas-pearl">
        <circle cx="23" cy="40" r="15" fill="var(--nghe)" />
        <circle cx="23" cy="40" r="10" fill="var(--son)" stroke="none" />
        <path d="M17 39Q19 32 25 35" {...THIN} stroke="var(--card)" strokeWidth="3" />
      </g>
      <g className="atlas-dragon">
        <path
          d="M97 47C186 -23 172 69 147 92Q126 117 163 128Q123 136 123 108C119 89 167 36 111 77Z"
          fill="var(--ma-deep)"
        />
        <path
          d="M102 62C160 16 149 63 136 87Q117 115 146 126"
          {...THIN}
          stroke="var(--nghe)"
          strokeWidth="6"
        />
        <path
          d="M133 34Q147 25 150 42M144 29Q161 24 159 49M153 52l9 8M148 68l8 9M139 84l7 9M132 99l5 9"
          {...THIN}
        />
        <path
          d="M64 46L43 19Q58 22 74 33L67 5Q92 12 92 30Q114 5 134 9L117 27L142 21L119 47L136 53L109 66L115 79L90 74Z"
          fill="var(--son)"
        />
        <path d="M93 34L104 14M102 19L117 13M69 42L55 12M59 21L46 12" {...THIN} strokeWidth="4" />
        <path
          d="M66 42Q88 21 104 40Q113 52 96 65L92 80L58 80L44 70L59 62L47 60L44 48Q50 38 66 42Z"
          fill="var(--nghe)"
        />
        <path d="M48 60Q65 68 88 55L74 75Q58 80 48 69L63 66Z" fill="var(--son)" />
        <path d="M60 63L65 72L70 62M72 62L78 68L81 59" fill="var(--card)" />
        <circle cx="82" cy="44" r="10" fill="var(--card)" />
        <circle cx="79" cy="45" r="5" fill="var(--ink)" />
        <circle cx="77" cy="43" r="2.5" stroke="none" fill="var(--card)" />
        <path d="M68 34Q84 29 91 38L100 33M51 50l4 -1" {...THIN} strokeWidth="4" />
        <g className="atlas-beard">
          <path d="M66 80L61 94L74 88L79 104L94 79L82 84Z" fill="var(--son)" />
          <path
            d="M52 53C4 58 57 101 11 79M60 56C98 49 97 120 113 83"
            {...THIN}
            strokeWidth="2.8"
          />
        </g>
      </g>
    </g>
  );
}

export function YardIcon({ id, className }: ArtProps & { id: string }) {
  return (
    <svg className={className} viewBox="0 0 210 155" aria-hidden>
      {id === "ban-bi" ? (
        <>
          <GlassBall x={70} y={97} r={37} color="var(--jade)" />
          <GlassBall x={139} y={100} r={29} color="var(--son)" />
          <GlassBall x={121} y={40} r={22} color="var(--ma-deep)" />
          <path d="M43 49Q58 23 87 24M53 53Q60 42 77 40" {...THIN} strokeWidth={4} />
        </>
      ) : id === "nhay-lo-co" ? (
        <g transform="translate(105 78) rotate(17) scale(.88)" {...INK}>
          {[
            [0, 49],
            [-28, 8],
            [28, 8],
            [0, -34],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect
                x="-26"
                y="-19"
                width="52"
                height="38"
                rx="5"
                fill={i === 1 ? "var(--son)" : "var(--card)"}
              />
              <text
                y="10"
                fontSize="30"
                textAnchor="middle"
                fontWeight="900"
                stroke="none"
                fill={i === 1 ? "var(--card)" : "var(--ink)"}
              >
                {i + 1}
              </text>
            </g>
          ))}
          {child(58, -69, "jump", 1, false, 1.05)}
        </g>
      ) : id === "rong-ran-len-may" ? (
        <g transform="translate(0 26)">
          {child(50, 12, "run", 0, true, 1.14)}
          {child(105, 1, "hold", 1, true, 1.14)}
          {child(159, 12, "run", 2, true, 1.14)}
        </g>
      ) : id === "danh-quay" ? (
        <g transform="translate(104 76) rotate(18)" {...INK} strokeWidth="3">
          <path d="M-54 -22V3L0 67L54 3V-22Z" fill="var(--wood)" />
          <path d="M-52 -4Q0 17 52 -4L37 24Q0 35 -37 24Z" fill="var(--son)" />
          <ellipse cy="-23" rx="54" ry="23" fill="var(--nghe)" />
          <ellipse cy="-23" rx="34" ry="13" fill="var(--son)" />
          <rect x="-7" y="-61" width="14" height="40" rx="5" fill="var(--wood)" />
          <path
            {...THIN}
            strokeWidth="3"
            d="M48 14Q110 5 66 -17M-51 -5Q-106 18 -27 34M-22 57Q-69 66 -20 71M22 57Q69 66 20 71"
          />
        </g>
      ) : (
        <g {...INK}>
          <path d="M137 76V147" strokeWidth="9" />
          <circle cx="137" cy="53" r="41" fill="var(--jade-soft)" strokeWidth="15" />
          <circle cx="137" cy="53" r="41" fill="none" stroke="var(--son)" strokeWidth="10" />
          <circle
            cx="137"
            cy="53"
            r="41"
            fill="none"
            stroke="var(--nghe)"
            strokeWidth="10"
            strokeDasharray="12 17"
          />
          <path d="M48 80Q47 10 138 56" strokeWidth="4" fill="none" strokeDasharray="6 7" />
          <svg x="13" y="52" width="92" height="92">
            <MapEmblem id="nem-con" />
          </svg>
        </g>
      )}
    </svg>
  );
}

/** Reusable scenery. Keep all movement behind the interactive layer. */
export function VillageView({ place }: { place: "library" | "suggest" | "chat" }) {
  const chat = place === "chat";
  return (
    <div aria-hidden className={"village-view village-" + place}>
      <div className="village-sun">
        <DrumSun className="size-full" />
      </div>
      <Cloud className="village-cloud absolute right-[3%] top-[14%] w-[19%] max-w-40" />
      <Cloud className="village-cloud absolute right-[36%] top-[26%] w-[13%] max-w-28 [animation-delay:-5s]" />
      <svg
        className="absolute inset-x-0 bottom-0 h-[60%] w-full"
        viewBox="0 0 980 155"
        preserveAspectRatio="none"
      >
        <path
          d="M0 132Q138 71 253 104T520 81Q627 -23 742 60Q814 108 905 46L980 14V155H0Z"
          fill="var(--ho)"
          opacity=".48"
        />
        <path
          d="M0 142Q170 110 276 123T519 103Q592 66 710 82T867 77Q920 46 980 57V155H0Z"
          {...THIN}
          stroke="var(--jade)"
          fill="var(--ma)"
          opacity=".6"
        />
        <path
          d="M0 143Q200 113 470 137Q580 151 718 110T980 100V155H0Z"
          fill={place === "library" ? "var(--nghe)" : "var(--ho)"}
        />
        <path
          d="M300 147Q595 152 730 119T980 111M490 158Q713 136 798 120T980 121"
          {...THIN}
          stroke="var(--card)"
          strokeWidth="4"
        />
      </svg>
      {chat ? (
        <>
          <Bamboo className="absolute bottom-0 -left-1 h-[42%]" />
          <Bamboo className="absolute bottom-0 -right-1 h-[32%] -scale-x-100" />
          <PuppetPond className="absolute inset-x-0 bottom-0 h-[10%] w-full" />
          <Lotus className="pond-float absolute bottom-[2%] left-[4%] w-[14%] max-w-24" />
          <Lotus className="pond-float absolute bottom-[1%] right-[3%] w-[17%] max-w-28" />
          {[false, true].map((right) => (
            <svg
              key={String(right)}
              viewBox="0 0 60 94"
              className={
                "story-lamp absolute -top-1 w-[12%] max-w-16 " +
                (right ? "right-[7%]" : "story-left left-[7%]")
              }
            >
              <g {...INK} strokeWidth="2.4">
                <path d="M30 0V89M26 72L24 86M34 72L36 86" />
                <rect x="19" y="18" width="22" height="53" rx="4" fill="var(--nghe)" />
                <ellipse cx="30" cy="44" rx="27" ry="22" fill="var(--son)" />
                <ellipse cx="30" cy="44" rx="16" ry="22" stroke="var(--nghe)" fill="none" />
                <path
                  d="M30 30L34 40L44 44L34 48L30 58L26 48L16 44L26 40Z"
                  fill="var(--nghe)"
                  stroke="none"
                />
              </g>
            </svg>
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <i
              className="story-spark"
              key={i}
              style={{
                left: (i % 2 === 0 ? 6 + i * 2 : 94 - i * 2) + "%",
                top: 21 + ((i * 29) % 67) + "%",
                animationDelay: -i * 1.7 + "s",
              }}
            />
          ))}
        </>
      ) : (
        <>
          <div className="village-birds">
            <Swallows />
          </div>
          <Festoon className="absolute -top-1 right-[10%] w-[38%] max-w-80" />
          {place === "library" ? (
            <>
              <Banyan className="village-tree absolute -right-[4%] bottom-[14%] h-[85%]" />
              <svg
                className="village-catch absolute right-[6%] bottom-1 h-[83%] max-w-[36%]"
                viewBox="0 0 300 180"
                preserveAspectRatio="xMidYMax meet"
              >
                {child(53, 80, "up", 1)}
                {child(247, 80, "up", 0, true)}
                <g className="village-ball" {...INK}>
                  <circle r="13" fill="var(--son)" />
                  <path d="M-10 -7Q2 -12 10 8Q-3 9 -10 -7" fill="var(--nghe)" strokeWidth="1.6" />
                  <circle cx="-5" cy="-5" r="3" stroke="none" fill="var(--card)" />
                </g>
              </svg>
            </>
          ) : (
            <>
              <Bamboo className="absolute -right-1 bottom-0 h-[74%]" />
              <Kite
                ribbon
                className="village-kite absolute right-[5%] top-[4%] w-[12%] max-w-16 overflow-visible"
              />
              <PuppetPond className="absolute inset-x-0 bottom-0 h-[15%] w-full" />
              <Lotus className="pond-float absolute bottom-0 right-[29%] w-[9%] max-w-20" />
              <Lotus className="pond-float absolute bottom-0 right-0 w-[10%] max-w-24" />
            </>
          )}
        </>
      )}
    </div>
  );
}

/** Chalk dashes on the tiles lead the eye between the two groups of signs. */
export function CourtyardChalk() {
  return (
    <svg
      aria-hidden
      className="yard-chalk pointer-events-none absolute inset-0 hidden size-full lg:block"
      viewBox="0 0 1200 620"
      preserveAspectRatio="none"
    >
      <g {...THIN} stroke="var(--card)" strokeWidth="3.5" opacity=".66" fill="none">
        <path
          strokeDasharray="7 13"
          d="M30 157C80 335 251 295 337 316S527 394 629 333S853 228 949 274S1180 366 1182 208"
        />
        <path d="M190 315q14 -14 23 0t25 0m-44 13q14 -14 23 0t25 0M968 78l8 -16 4 16 19 -3 -13 15 7 17 -17 -9 -15 13 4 -19 -15 -8Z" />
        <path d="M41 367q-18 -31 12 -48t36 6t-22 15q-12 -5 0 -14M1150 571q32 -16 32 -43m-10 49q23 -12 23 -25" />
      </g>
    </svg>
  );
}

export function InvitationArt({ kite = false }: { kite?: boolean }) {
  return (
    <svg viewBox="0 0 224 162" aria-hidden className="invitation-art">
      <circle cx="124" cy="91" r="67" fill="var(--card)" opacity=".58" />
      <svg x="21" y="22" width="85" height="42" className="invitation-cloud">
        <Cloud />
      </svg>
      <svg x="158" y="46" width="65" height="33">
        <Cloud />
      </svg>
      <path d="M-2 145Q37 108 66 121T147 113Q199 83 224 165H-2Z" {...THIN} fill="var(--ma)" />
      <path d="M-2 164Q74 129 139 143Q198 139 219 166H-2Z" {...THIN} fill="var(--ma-deep)" />
      {kite ? (
        <>
          <path d="M99 86Q129 99 165 47" {...THIN} fill="none" />
          <g className="invitation-kite">
            <svg x="117" y="0" width="84" height="128" overflow="visible">
              <Kite ribbon />
            </svg>
          </g>
          {child(69, 68, "run", 0, false, 0.9)}
        </>
      ) : (
        <>
          {child(163, 77, "up", 1, true, 0.87)}
          {child(79, 66, "reach", 2)}
          <g className="chat-dots" {...INK}>
            <path
              d="M108 10h49a14 14 0 0 1 14 14v8q0 14 -14 14h-25l-17 10 2 -10h-9q-14 0 -14 -14v-8q0 -14 14 -14Z"
              fill="var(--card)"
            />
            {[116, 132, 148].map((x, i) => (
              <circle
                key={i}
                cx={x}
                cy="28"
                r="5"
                fill="var(--son)"
                stroke="none"
                style={{ animationDelay: i * 0.18 + "s" }}
              />
            ))}
          </g>
        </>
      )}
    </svg>
  );
}

export function Dragonfly({ className }: ArtProps) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 100 72">
      <g {...INK}>
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? "translate(100 0) scale(-1 1)" : undefined}>
            <g className="reed-wing">
              <path d="M49 28Q14 -7 5 12Q-1 25 49 28Z" fill="var(--card)" />
              <path d="M49 28Q8 23 10 38Q18 50 49 28Z" fill="var(--jade-soft)" />
              <path d="M15 15L46 28L20 36" {...THIN} fill="none" opacity=".5" />
            </g>
          </g>
        ))}
        <path d="M46 29Q50 16 54 29L51 63Q49 70 48 63Z" fill="var(--son)" />
        <path d="M47 38H53M48 46H52M48 54H52" stroke="var(--nghe)" />
        <circle cx="50" cy="20" r="7" fill="var(--son)" />
        <circle cx="44" cy="17" r="4" fill="var(--ink)" />
        <circle cx="56" cy="17" r="4" fill="var(--ink)" />
      </g>
    </svg>
  );
}
