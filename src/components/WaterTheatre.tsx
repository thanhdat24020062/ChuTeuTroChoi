import { useEffect, useState } from "react";
import { Theater, Drum, Pause, Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "./ui/dialog";
import { Lotus, LuckyCarp, PuppetPond, WaterStage } from "./folk-art";
import { SoundToggle } from "./SoundToggle";
import { ChuTeuMascot } from "./ChuTeuMascot";
import { actDuration, playSound, setTheatreAct } from "@/lib/sound";
const acts = [
  ["Tễu chào hội", "Loa, loa, loa! Mời bạn gõ trống cùng Tễu để mở hội trên mặt nước!"],
  ["Cá chép đùa sen", "Cá chép quẫy đuôi tìm bạn. Gõ trống xem cá nhảy cao đến đâu!"],
  ["Rồng phun mưa", "Hai rồng phun mưa, bốn cá chép múa cùng Tễu. Mình cùng gõ trống nào!"],
] as const;
function Show() {
  const [scene, select] = useState(0),
    [beat, hit] = useState(0),
    [paused, pause] = useState(false),
    [ended, setEnded] = useState(false);
  useEffect(() => {
    setTheatreAct(paused ? "paused" : scene);
    if (paused) return;
    const timer = window.setTimeout(() => {
      if (scene < 2) {
        select(scene + 1);
        hit(0);
      } else {
        setEnded(true);
        pause(true);
      }
    }, actDuration);
    return () => clearTimeout(timer);
  }, [scene, paused]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) pause(true);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      setTheatreAct(null);
    };
  }, []);
  function drum() {
    playSound("trong");
    setEnded(false);
    hit((n) => n + 1);
    pause(false);
  }
  return (
    <>
      <DialogHeader className="flex-row items-center justify-between gap-1 space-y-0 pr-8 text-left">
        <DialogTitle className="brand-wordmark text-xl text-primary sm:text-3xl">
          Rối nước sân đình
        </DialogTitle>
        <DialogDescription className="sr-only">
          Chọn một trong ba tích rối và gõ trống để tương tác.
        </DialogDescription>
        <SoundToggle theatre />
      </DialogHeader>
      <div
        className="water-show relative aspect-[800/430] w-full overflow-hidden rounded-2xl border-2 border-ink"
        data-paused={paused}
        data-act={scene}
      >
        <WaterStage scene={scene} beat={beat} />
        <div className="absolute inset-x-0 bottom-[12%] flex justify-center">
          <ChuTeuMascot
            className={scene === 0 ? "w-[17%]" : "w-[15%]"}
            cheer={beat}
            pose={scene === 2 ? "celebrate" : scene === 1 ? "story" : "greet"}
            message={null}
          />
        </div>
        <div key={scene + "-" + beat} className="pointer-events-none absolute inset-0">
          {[14, 30, 59, 75].map((left, i) => (
            <div
              key={i}
              style={{
                left: left + "%",
                bottom: i === 1 || i === 2 ? "4%" : "9%",
                width: scene === 1 ? "12%" : "10.5%",
              }}
              className={"absolute " + (i >= 2 ? "-scale-x-100" : "")}
            >
              <div className={beat ? "carp-accent" : ""}>
                <LuckyCarp className={`w-full shoal-fish fish-${i}`} />
              </div>
              <span className="absolute inset-x-1 bottom-0 h-[15%] rounded-[50%] border-2 border-card/80" />
            </div>
          ))}
        </div>
        <Lotus className="pond-float absolute bottom-[3%] left-[1%] w-[10%]" />
        <Lotus className="pond-float absolute right-[1%] bottom-[3%] w-[10%]" />
        {beat > 0 && (
          <div
            key={"water" + beat}
            className="pond-splash absolute bottom-[4%] left-[28%] h-[12%] w-[44%] rounded-[50%] border-4 border-card opacity-0"
          />
        )}
      </div>
      <p
        className="rounded-xl bg-jade-soft px-3 py-2 text-center text-sm leading-relaxed font-semibold sm:text-base"
        aria-live="polite"
      >
        {acts[scene]![1]}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {acts.map(([name], i) => (
          <button
            key={name}
            aria-pressed={scene === i}
            onClick={() => {
              select(i);
              setEnded(false);
              pause(false);
              hit(0);
              playSound("mo");
            }}
            className="press min-h-12 rounded-xl border-2 border-ink bg-card px-1 text-sm font-bold aria-pressed:bg-nghe"
          >
            {name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button className="festival-btn bg-primary text-card" onClick={drum}>
          <Drum size={18} />
          Gõ trống
        </button>
        <button
          className="press flex min-h-11 items-center gap-1 px-2 font-bold"
          onClick={() => {
            if (ended) {
              select(0);
              hit(0);
              setEnded(false);
            }
            pause(!paused);
          }}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
          {paused ? (ended ? "Xem lại" : "Tiếp tục") : "Tạm dừng"}
        </button>
      </div>
    </>
  );
}
export function WaterTheatre() {
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) playSound("trong");
      }}
    >
      <div className="relative flex h-20 items-center justify-center border-t-2 border-ink sm:h-24">
        <PuppetPond className="absolute inset-0 size-full" />
        <Lotus className="pond-float absolute bottom-2 left-[3%] w-14 sm:left-[10%] sm:w-24" />
        <LuckyCarp className="carp-jump absolute bottom-2 left-[24%] hidden w-20 sm:block" />
        <div className="absolute right-[3%] bottom-2 w-14 -scale-x-100 sm:right-[24%] sm:w-20">
          <LuckyCarp className="carp-jump w-full [animation-delay:-1s]" />
        </div>
        <Lotus className="pond-float absolute right-[10%] bottom-1 hidden w-24 sm:block" />
        <DialogTrigger asChild>
          <button className="festival-btn relative bg-nghe">
            <Theater size={21} />
            Mở màn rối nước
          </button>
        </DialogTrigger>
      </div>
      <DialogContent className="water-dialog paper-card flex max-h-[94dvh] w-[96vw] max-w-3xl flex-col gap-3 overflow-y-auto p-3 sm:p-5 [&>*]:shrink-0">
        <Show />
      </DialogContent>
    </Dialog>
  );
}
