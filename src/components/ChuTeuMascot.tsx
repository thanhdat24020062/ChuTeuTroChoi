import { useEffect, useRef, useState } from "react";

import {
  TeuArm,
  TeuCostume,
  TeuEyelids,
  TeuFan,
  TeuForearm,
  TeuSplash,
  TeuSparkles,
} from "./folk-art";
import bodyAsset from "@/assets/chu-teu-body.webp.asset.json";
import handAsset from "@/assets/chu-teu-hand.webp.asset.json";
import { cn } from "@/lib/utils";

export type TeuPose = "idle" | "greet" | "listen" | "story" | "think" | "encourage" | "celebrate";
const greetings = ["fan", "wink", "hop", "bow", "look"] as const;
const interludes = ["blink", "tilt", "wink", "hop", "look", "bow"] as const;
type Action = TeuPose | "fan" | (typeof interludes)[number];
const duration = {
  greet: 1250,
  listen: 1450,
  story: 1800,
  think: 1650,
  encourage: 1250,
  celebrate: 1350,
  fan: 1200,
  blink: 220,
  tilt: 1100,
  wink: 1100,
  hop: 1100,
  bow: 1200,
  look: 1250,
};
const isFeedback = (action: Action) => action === "celebrate" || action === "encourage";

/** Each new pose is performed once. One clock owns the whole puppet, including idle gestures. */
export function ChuTeuMascot({
  className,
  message = "Xin chào!",
  cheer = 0,
  pose = "idle",
}: {
  className?: string;
  message?: string | null;
  cheer?: number;
  pose?: TeuPose;
}) {
  const root = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false);
  const [action, setAction] = useState<Action>("idle");
  const play = useRef<(pose: TeuPose) => void>(() => {});
  const [greeting, setGreeting] = useState<(typeof greetings)[number]>("fan");
  const lastCheer = useRef(cheer);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = typeof IntersectionObserver === "undefined";
    function sync() {
      setActive(inView && !document.hidden && !motion.matches);
    }
    const observer = inView
      ? null
      : new IntersectionObserver(([entry]) => {
          inView = !!entry?.isIntersecting;
          sync();
        });
    observer?.observe(root.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!active) {
      setAction("idle");
      return;
    }
    let timer: number;
    let current: Action = "idle";
    let tap = 0;
    let interlude = 0;
    function schedule(callback: () => void, ms: number) {
      window.clearTimeout(timer);
      timer = window.setTimeout(callback, ms);
    }
    function show(next: Action) {
      current = next;
      setAction(next);
    }
    function rest() {
      show("idle");
      const wait = 5000 + Math.random() * 4000;
      const aside = interludes[interlude] ?? "blink";
      interlude = (interlude + 1) % interludes.length;
      schedule(() => {
        show(aside);
        schedule(() => {
          show("idle");
          schedule(
            () => {
              show("fan");
              schedule(rest, duration.fan);
            },
            wait - 2000 - duration[aside],
          );
        }, duration[aside]);
      }, 2000);
    }
    play.current = (next) => {
      if (next === "idle" || next === current) return;
      if (next === "greet") {
        if (isFeedback(current)) return;
        setGreeting(greetings[tap] ?? "fan");
        tap = (tap + 1) % greetings.length;
      }
      show(next);
      schedule(rest, duration[next]);
    };
    rest();
    return () => {
      window.clearTimeout(timer);
      play.current = () => {};
    };
  }, [active]);

  useEffect(() => {
    const reward = cheer > lastCheer.current;
    lastCheer.current = cheer;
    if (active) play.current(reward ? "celebrate" : pose);
  }, [active, cheer, pose]);

  const trick = action === "greet" ? greeting : action;
  return (
    <button
      type="button"
      ref={root}
      aria-label="Chú Tễu đeo vòng cổ AI. Bấm để xem chú làm trò."
      data-gesture={action}
      data-trick={trick}
      data-active={active}
      onClick={() => play.current("greet")}
      className={cn(
        "relative isolate block aspect-[3/4] cursor-pointer rounded-3xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="teu-jump pointer-events-none absolute inset-0 block">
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

        <span className="teu-puppet absolute inset-0 block origin-bottom scale-94">
          <TeuArm />
          <img
            src={bodyAsset.url}
            alt="Chú Tễu, chú rối nước tươi cười cầm quạt"
            width={720}
            height={960}
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 size-full select-none teu-body"
          />
          <img
            src={bodyAsset.url}
            alt=""
            draggable={false}
            className="teu-vest absolute inset-0 size-full select-none"
          />
          <TeuCostume />
          <span className="teu-forearm absolute inset-0 block">
            <TeuForearm />
            <span className="teu-fist absolute inset-0 block">
              <TeuFan />
              <img
                src={bodyAsset.url}
                alt=""
                draggable={false}
                className="teu-grip absolute inset-0 size-full select-none"
              />
            </span>
          </span>
          <span className="teu-head absolute inset-0 block">
            <img
              src={bodyAsset.url}
              alt=""
              width={720}
              height={960}
              draggable={false}
              className="absolute inset-0 size-full select-none"
            />
            <TeuEyelids />
          </span>
          <img
            src={handAsset.url}
            alt=""
            width={720}
            height={960}
            draggable={false}
            className="absolute inset-0 size-full origin-[87.4%_40.1%] teu-hand select-none"
          />
          {(action === "celebrate" ||
            action === "greet" ||
            trick === "hop" ||
            trick === "wink") && <TeuSparkles key={action} />}
        </span>
      </span>

      {(trick === "hop" || action === "celebrate") && <TeuSplash />}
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
