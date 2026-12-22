import { useEffect, useState } from "react";

import bodyAsset from "@/assets/chu-teu-body.webp.asset.json";
import handAsset from "@/assets/chu-teu-hand.webp.asset.json";
import { cn } from "@/lib/utils";

/**
 * Chú Tễu rising out of the water like a water puppet: he bobs, waves, and hops when tapped.
 * `message` is what his speech bubble says (null hides it); a new `cheer` number makes him hop for joy.
 */
export function ChuTeuMascot({
  className,
  message = "Xin chào!",
  cheer = 0,
}: {
  className?: string;
  message?: string | null;
  cheer?: number;
}) {
  const [hopping, setHopping] = useState(false);

  useEffect(() => {
    if (cheer > 0) setHopping(true);
  }, [cheer]);

  return (
    <button
      type="button"
      aria-label="Chú Tễu vẫy chào. Bấm để chú nhảy lên."
      onClick={() => setHopping(true)}
      className={cn(
        "relative isolate block aspect-[3/4] cursor-pointer rounded-3xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      {message ? (
        <span
          aria-hidden
          className="absolute bottom-[97%] left-1/2 z-20 w-max max-w-[min(15rem,62vw)] -translate-x-1/2"
        >
          <span
            key={message}
            className="relative block animate-pop-in rounded-[1.1rem_1.3rem_1.1rem_1.4rem] border-2 border-ink bg-card px-3.5 py-2 text-left text-sm leading-snug font-semibold text-foreground shadow-[0_3px_0_color-mix(in_oklch,var(--ink)_24%,transparent)] md:text-base"
          >
            {message}
            <span className="absolute top-full left-1/2 -mt-[7px] block size-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-card" />
          </span>
        </span>
      ) : null}

      <span
        className={cn("absolute inset-0 block", hopping && "animate-teu-hop")}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setHopping(false);
        }}
      >
        <span className="absolute inset-0 block origin-bottom animate-teu-bob">
          <img
            src={bodyAsset.url}
            alt="Chú Tễu, chú rối nước tươi cười cầm quạt"
            width={720}
            height={960}
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 size-full select-none"
          />
          <img
            src={handAsset.url}
            alt=""
            width={720}
            height={960}
            draggable={false}
            className="absolute inset-0 size-full origin-[87.4%_40.1%] animate-teu-wave select-none"
          />
        </span>
      </span>

      <span aria-hidden className="absolute inset-x-[-8%] bottom-[-5%] z-10 block h-[17%]">
        <span className="absolute inset-0 animate-teu-ripple rounded-[50%] border-2 border-jade/50 motion-reduce:hidden" />
        <span className="absolute inset-0 animate-teu-ripple rounded-[50%] border-2 border-jade/50 [animation-delay:1.3s] motion-reduce:hidden" />
        <span className="absolute inset-[6%_4%] rounded-[50%] border-2 border-ink/50 bg-ho" />
        <span className="absolute top-[38%] left-[22%] h-[6%] w-[22%] rounded-full bg-card/70" />
        <span className="absolute top-[58%] right-[20%] h-[6%] w-[14%] rounded-full bg-card/70" />
      </span>
    </button>
  );
}
