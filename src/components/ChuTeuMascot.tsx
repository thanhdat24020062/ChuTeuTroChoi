import { useCallback, useEffect, useRef, useState } from "react";

import { TeuCostume, TeuEyelids, TeuSparkles } from "./folk-art";
import bodyAsset from "@/assets/chu-teu-body.webp.asset.json";
import handAsset from "@/assets/chu-teu-hand.webp.asset.json";
import { cn } from "@/lib/utils";

const gestures = ["wink", "bow", "hop", "look"] as const;
type Gesture = (typeof gestures)[number];

/**
 * A water puppet with a different greeting on each tap and occasional idle gestures.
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
  const [gesture, setGesture] = useState<Gesture>();
  const next = useRef(0);
  const greet = useCallback(() => {
    setGesture(gestures[next.current]);
    next.current = (next.current + 1) % gestures.length;
  }, []);

  useEffect(() => {
    if (cheer > 0) setGesture("hop");
  }, [cheer]);

  useEffect(() => {
    if (!gesture) return;
    const end = window.setTimeout(() => setGesture(undefined), 1600);
    return () => window.clearTimeout(end);
  }, [gesture]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function resetIdle() {
      window.clearTimeout(timer);
      if (document.hidden || motion.matches) return;
      timer = window.setTimeout(() => {
        greet();
        resetIdle();
      }, 9500);
    }
    resetIdle();
    window.addEventListener("pointerdown", resetIdle);
    window.addEventListener("keydown", resetIdle);
    document.addEventListener("visibilitychange", resetIdle);
    motion.addEventListener("change", resetIdle);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", resetIdle);
      window.removeEventListener("keydown", resetIdle);
      document.removeEventListener("visibilitychange", resetIdle);
      motion.removeEventListener("change", resetIdle);
    };
  }, [greet]);

  return (
    <button
      type="button"
      aria-label="Chú Tễu đeo vòng cổ AI. Bấm để xem chú làm trò."
      data-gesture={gesture}
      onClick={greet}
      className={cn(
        "relative isolate block aspect-[3/4] cursor-pointer rounded-3xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      <span className={cn("absolute inset-0 block", gesture === "hop" && "animate-teu-hop")}>
        {message ? (
          <span
            aria-hidden
            className="absolute bottom-[110%] left-1/2 z-20 w-max max-w-[min(15rem,78vw)] -translate-x-1/2"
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

        <span className="absolute inset-0 block origin-bottom scale-94 animate-teu-bob">
          <img
            src={bodyAsset.url}
            alt="Chú Tễu, chú rối nước tươi cười cầm quạt"
            width={720}
            height={960}
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 size-full select-none [clip-path:inset(39%_0_0)]"
          />
          <TeuCostume />
          <span className="teu-head absolute inset-0 block">
            <img
              src={bodyAsset.url}
              alt=""
              width={720}
              height={960}
              draggable={false}
              className="absolute inset-0 size-full select-none"
            />
            {/* Restart both eyelids together after a wink, even on rapid taps. */}
            <TeuEyelids key={gesture ?? "rest"} />
          </span>
          <img
            src={handAsset.url}
            alt=""
            width={720}
            height={960}
            draggable={false}
            className="absolute inset-0 size-full origin-[87.4%_40.1%] animate-teu-wave select-none"
          />
          {gesture && <TeuSparkles key={gesture} />}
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
