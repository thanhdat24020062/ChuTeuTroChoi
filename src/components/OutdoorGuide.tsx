import { recordPlay } from "@/lib/play-journal";
import { useState, useRef, useEffect, type ReactElement } from "react";
import { Play, Pause, RotateCcw, Map, Clapperboard, Footprints, PackageOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { silenceVoice } from "@/hooks/use-voice";
import { GuideVoice } from "./GuideVoice";
import { GameFacts } from "./GameFacts";
import { OutdoorArt, PlaygroundArt } from "./folk-art";
import { type FolkGame, placesLabel, activityLabel, gearLabel } from "@/lib/folk-games";
import { outdoorGuides } from "@/lib/outdoor-guides";

function Simulation({ game }: { game: FolkGame }) {
  useEffect(() => {
    recordPlay(game.id, "outdoor");
  }, [game.id]);
  const [diagram, setDiagram] = useState(false);
  const [paused, setPaused] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [slow, setSlow] = useState(false);
  const scene = useRef<HTMLSpanElement>(null);
  const animations = () => scene.current?.getAnimations({ subtree: true }) ?? [];
  useEffect(() => {
    for (const animation of animations()) {
      animation.playbackRate = slow ? 0.5 : 1;
      if (paused) animation.pause();
      else animation.play();
    }
  }, [paused, slow, diagram]);
  function restart() {
    for (const animation of animations()) animation.currentTime = 0;
    setPaused(false);
  }
  const button =
    "press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-ink/60 px-3 text-sm font-semibold disabled:opacity-50";
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          className={button + (diagram ? "" : " bg-nghe")}
          aria-pressed={!diagram}
          onClick={() => setDiagram(false)}
        >
          <Clapperboard size={16} />
          Mô phỏng
        </button>
        <button
          className={button + (diagram ? " bg-nghe" : "")}
          aria-pressed={diagram}
          onClick={() => setDiagram(true)}
        >
          <Map size={16} />
          Sơ đồ sân chơi
        </button>
      </div>
      {diagram ? (
        <div className="grid aspect-[320/162] animate-pop-in place-items-center rounded-2xl border-2 border-ink bg-background">
          <PlaygroundArt formation={outdoorGuides[game.id]![0]} />
        </div>
      ) : (
        <>
          <button
            type="button"
            className="relative block w-full overflow-hidden rounded-2xl border-2 border-ink"
            aria-label={paused ? "Tiếp tục hình minh họa" : "Dừng hình minh họa"}
            onClick={() => setPaused(!paused)}
          >
            <span className="demo-scene block" ref={scene}>
              <OutdoorArt id={game.id} className="w-full" />
            </span>
            {paused && (
              <span className="absolute inset-0 grid place-items-center bg-ink/10">
                <Play className="size-12 rounded-full border-2 border-ink bg-card p-3" />
              </span>
            )}
          </button>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button className={button + " bg-nghe"} onClick={() => setPaused(!paused)}>
              {paused ? (
                <>
                  <Play size={15} />
                  Phát
                </>
              ) : (
                <>
                  <Pause size={15} />
                  Tạm dừng
                </>
              )}
            </button>
            <button className={button} onClick={restart}>
              <RotateCcw size={15} />
              Xem lại
            </button>
            <button
              className={button + (slow ? " bg-ma/40" : "")}
              aria-pressed={slow}
              aria-label="Phát chậm"
              onClick={() => setSlow(!slow)}
            >
              {slow ? "0,5×" : "1×"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function OutdoorGuide({ game, children }: { game: FolkGame; children: ReactElement }) {
  const guide = outdoorGuides[game.id];
  if (!guide) return null;
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) silenceVoice();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="paper-card max-h-[92dvh] w-[94vw] max-w-4xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="pr-7 text-left">
          <DialogTitle className="brand-wordmark text-3xl text-primary sm:text-4xl">
            {game.name}
          </DialogTitle>
          <DialogDescription className="font-semibold">
            Chơi ngoài đời · {placesLabel(game)}
          </DialogDescription>
        </DialogHeader>
        <GuideVoice id={game.id} name={game.name} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7">
          <div className="min-w-0">
            <Simulation game={game} />
            <GameFacts gameId={game.id} outdoor compact />
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <span className="inline-flex items-center gap-2 rounded-xl bg-ma/30 px-3 py-2">
                <Footprints size={17} />
                {activityLabel(game)}
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl bg-ho/30 px-3 py-2">
                <PackageOpen size={17} />
                {gearLabel(game)}
              </span>
            </div>
            <ol className="space-y-4">
              {guide.slice(1).map((text, i) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-nghe font-bold">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="brand-wordmark text-xl">
                      {["Chuẩn bị", "Cách chơi", "Kết thúc lượt"][i]}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed sm:text-base">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
