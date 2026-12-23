import { useEffect, useState } from "react";
import { Dices, RotateCw } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "./ui/dialog";
import { FestivalWheel } from "./folk-art";
import { GameCard } from "./GameCard";
import { Confetti } from "./Confetti";
import { drawGames, type FolkGame } from "@/lib/folk-games";
import { playSound } from "@/lib/sound";

function Spin({ games }: { games: FolkGame[] }) {
  const [draw, setDraw] = useState(() => drawGames(games));
  const [ready, setReady] = useState(false);
  const [angle, setAngle] = useState(0);
  const winner = draw.games[draw.index]!;
  useEffect(() => {
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = window.setTimeout(() => {
      setAngle(1440 - (360 * draw.index) / draw.games.length);
    }, 60);
    const ticks = instant
      ? []
      : [100, 240, 380, 540, 760, 1050, 1450].map((ms) =>
          window.setTimeout(() => playSound("mo"), ms),
        );
    const end = window.setTimeout(
      () => {
        setReady(true);
        playSound("dung");
      },
      instant ? 80 : 2000,
    );
    return () => {
      window.clearTimeout(spin);
      window.clearTimeout(end);
      ticks.forEach((t) => window.clearTimeout(t));
    };
  }, [draw]);
  function again() {
    setReady(false);
    setAngle(0);
    setDraw(drawGames(games, winner.id));
  }
  return (
    <>
      <div className="text-center">
        <DialogTitle className="brand-wordmark px-6 text-3xl text-primary">
          Vòng quay hội làng
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm">
          Mỗi lượt chọn ngẫu nhiên từ {games.length} trò phù hợp.
        </DialogDescription>
      </div>
      <div className="grid items-center gap-4 md:grid-cols-2 md:gap-7">
        <div className="flex flex-col items-center gap-4">
          <div key={winner.id} className="w-[min(59vw,32dvh)] md:w-full md:max-w-80">
            <FestivalWheel angle={angle} names={draw.games.map((g) => g.name)} />
          </div>
          <button
            disabled={!ready}
            onClick={again}
            className="festival-btn bg-nghe disabled:opacity-70"
          >
            <RotateCw size={17} className={ready ? "" : "animate-spin"} />
            {ready ? "Quay lại" : "Đang quay…"}
          </button>
        </div>
        <div className="min-w-0" aria-live="polite">
          {ready ? (
            <div className="animate-rise">
              <Confetti burst={1} />
              <GameCard game={winner} />
            </div>
          ) : (
            <div className="grid min-h-28 place-items-center rounded-3xl border-2 border-dashed border-ink/30 bg-card/50 p-6 text-center md:min-h-96">
              <div>
                <img
                  src="/favicon.png"
                  alt=""
                  className="mx-auto mb-3 size-16 animate-bounce rounded-full border-2 border-ink"
                />
                <p className="brand-wordmark text-2xl">Cùng đoán xem trò gì nhé!</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function GameWheel({ games }: { games: FolkGame[] }) {
  if (games.length < 2) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="festival-btn group bg-primary text-primary-foreground">
          <Dices size={21} className="group-hover:animate-wiggle" />
          Quay chọn trò
        </button>
      </DialogTrigger>
      <DialogContent className="paper-card max-h-[92dvh] w-[94vw] max-w-4xl overflow-y-auto p-4 md:p-7">
        <Spin games={games} />
      </DialogContent>
    </Dialog>
  );
}
