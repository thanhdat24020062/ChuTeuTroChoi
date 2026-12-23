import { TeuFeedback } from "@/components/TeuFeedback";
import { useTeuFeedback } from "@/hooks/use-teu-feedback";
import { quanCue } from "@/lib/teu-feedback";
import { useLiveBoard } from "@/hooks/use-live-board";
import { useBoardSession } from "@/hooks/use-board-session";
import { BoardTools } from "@/components/BoardTools";
import * as rules from "@/lib/oanquan";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CircleHelp,
  Hand,
  RotateCcw,
} from "lucide-react";

import { ScoreBurst } from "@/components/ScoreBurst";
import { Confetti } from "@/components/Confetti";
import { GameIntro } from "@/components/GameIntro";
import { boardSearch, type BoardMode as Mode } from "@/lib/folk-games";
import { BoardHeader, type Speed } from "@/components/BoardHeader";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sound";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CELL_COUNT,
  cellsOf,
  chooseComputerMove,
  isQuanCell,
  ownerOf,
  playMove,
  QUAN_VALUE,
  type Cell,
  type Dir,
  type GameState,
  type Player,
  type Step,
} from "@/lib/oanquan";

export const Route = createFileRoute("/o-an-quan")({
  validateSearch: boardSearch,
  head: () => ({
    meta: [
      { title: "Ô ăn quan — Chú Tễu AI" },
      {
        name: "description",
        content:
          "Chơi Ô ăn quan trên bàn chơi to rõ: từng quân được rải chậm rãi kèm lời giải thích, chơi hai người hoặc đấu với chú Tễu.",
      },
      { property: "og:title", content: "Ô ăn quan — Chú Tễu AI" },
      {
        property: "og:description",
        content: "Bàn Ô ăn quan to rõ, rải quân chậm rãi, dễ theo dõi trên máy tính và điện thoại.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OAnQuan,
});

type Animation = { steps: Step[]; next: GameState; index: number };

const SPEED_MS: Record<Speed, number> = { slow: 1300, normal: 800, fast: 400 };

// Where each of the 12 cells sits. Phones: a tall board, quan cells at the top and bottom,
// player 1 in the left column. Wider screens: a long board, quan cells at the ends,
// player 1 in the bottom row.
const CELL_POSITION = [
  "col-start-1 col-span-2 row-start-1 md:col-span-1 md:col-start-1 md:row-start-1 md:row-span-2",
  "col-start-1 row-start-2 md:col-start-2 md:row-start-2",
  "col-start-1 row-start-3 md:col-start-3 md:row-start-2",
  "col-start-1 row-start-4 md:col-start-4 md:row-start-2",
  "col-start-1 row-start-5 md:col-start-5 md:row-start-2",
  "col-start-1 row-start-6 md:col-start-6 md:row-start-2",
  "col-start-1 col-span-2 row-start-7 md:col-span-1 md:col-start-7 md:row-start-1 md:row-span-2",
  "col-start-2 row-start-6 md:col-start-6 md:row-start-1",
  "col-start-2 row-start-5 md:col-start-5 md:row-start-1",
  "col-start-2 row-start-4 md:col-start-4 md:row-start-1",
  "col-start-2 row-start-3 md:col-start-3 md:row-start-1",
  "col-start-2 row-start-2 md:col-start-2 md:row-start-1",
] as const;

const QUAN_SHAPE: Record<number, string> = {
  0: "rounded-t-[3.5rem] rounded-b-xl md:rounded-r-xl md:rounded-l-[7rem]",
  6: "rounded-b-[3.5rem] rounded-t-xl md:rounded-l-xl md:rounded-r-[7rem]",
};

// Pebbles picked up from the yard: no two quite the same.
const PEBBLES = [
  "rounded-[55%_45%_50%_50%] bg-stone",
  "rounded-[45%_55%_60%_40%] rotate-12 bg-wood-deep",
  "rounded-[50%_50%_40%_60%] -rotate-6 bg-stone/85",
  "rounded-[60%_40%_55%_45%] rotate-45 bg-wood",
  "rounded-[50%] bg-stone",
] as const;

function playerName(player: Player, mode: Mode): string {
  if (mode === "computer") {
    return player === 0 ? "Bạn" : "Chú Tễu";
  }
  return player === 0 ? "Người chơi 1" : "Người chơi 2";
}

function cellNumber(index: number): number {
  return index < 6 ? index : index - 6;
}

function describeStep(step: Step, mode: Mode): string {
  const name = playerName(step.player, mode);
  switch (step.kind) {
    case "pickup":
      return `${name} bốc ${step.amount} quân ở ô này lên tay.`;
    case "drop":
      return step.hand > 0
        ? `Rải 1 quân vào ô này. Trong tay còn ${step.hand} quân.`
        : "Rải quân cuối cùng vào ô này. Giờ xem ô kế tiếp có gì.";
    case "capture":
      return `Ô trước mặt trống, ô sau có quân: ${name} ăn được ${step.amount} điểm!`;
    case "stop-quan":
      return "Ô kế tiếp là ô quan nên không được bốc. Hết lượt.";
    case "stop-quan-non":
      return "Quan còn non (bên cạnh chưa đủ 5 quân dân) nên chưa được ăn. Hết lượt.";
    case "stop-empty":
      return "Hai ô liền nhau đều trống nên không ăn được gì. Hết lượt.";
    case "stop-captured":
      return `${name} ăn xong. Hết lượt.`;
    case "refill":
      return `${name} hết quân trên hàng của mình: trả ${step.amount} điểm để rải lại mỗi ô 1 quân.`;
    case "gameover":
      return "Cả hai quan đã bị ăn. Quân còn lại ở hàng nào thuộc về người chơi hàng đó.";
  }
}

function OAnQuan() {
  const { mode } = Route.useSearch();
  if (!mode) return <GameIntro id="o-an-quan" />;
  return <BoardGame key={mode} mode={mode} />;
}

function BoardGame({ mode }: { mode: Mode }) {
  const {
    game,
    loaded,
    level,
    setLevel,
    remember,
    finish,
    rewind,
    moves: history,
    hasMoves,
    saved,
  } = useBoardSession("o-an-quan", mode, rules);
  const hints = useTeuFeedback();
  const { say, clearError } = hints;
  const [tip, setTip] = useState<rules.Move | null>(null);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [selected, setSelected] = useState<number | null>(null);
  const [animation, setAnimation] = useState<Animation | null>(null);

  const step = animation ? (animation.steps[animation.index] ?? null) : null;
  const board = step ? step.board : game.board;
  const scores = step ? step.scores : game.scores;
  const busy = animation !== null;
  const computerTurn = mode === "computer" && game.turn === 1 && !game.over;
  const canChoose = loaded && !busy && !game.over && !computerTurn;

  // On the board, "first" is left (wide screens) or up (phones).
  const firstDir: Dir = game.turn === 0 ? -1 : 1;
  const secondDir: Dir = game.turn === 0 ? 1 : -1;

  const start = useCallback(
    (cell: number, dir: Dir) => {
      clearError();
      const { steps, next } = playMove(game, { cell, dir });
      remember({ cell, dir }, game.turn, {
        points: next.scores[game.turn] - game.scores[game.turn],
        scores: next.scores,
        over: next.over,
      });
      setTip(null);
      setSelected(null);
      setAnimation({ steps, next, index: 0 });
    },
    [game, remember, clearError],
  );

  // Play the move one step at a time so everyone can follow it.
  useEffect(() => {
    if (!animation) return;
    const timer = window.setTimeout(() => {
      if (animation.index + 1 < animation.steps.length) {
        setAnimation({ ...animation, index: animation.index + 1 });
      } else {
        finish(animation.next, animation.next.over);
        say(quanCue(mode, animation.steps, animation.next));
        setAnimation(null);
      }
    }, SPEED_MS[speed]);
    return () => window.clearTimeout(timer);
  }, [animation, speed, finish, mode, say]);

  // The computer waits a moment before it moves.
  useEffect(() => {
    if (!computerTurn || busy) return;
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(game, Math.random, level);
      if (move) start(move.cell, move.dir);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [busy, computerTurn, game, start, level]);

  // Each step has its own sound: pebbles clicking, a drum for a capture, a fanfare at the end.
  useEffect(() => {
    if (!step) return;
    if (step.kind === "capture") playSound("trong");
    else if (step.kind === "gameover") playSound("thang");
    else if (step.kind === "pickup" || step.kind === "drop" || step.kind === "refill")
      playSound("soi");
    else playSound("mo");
  }, [step]);

  const hintFor = (index: number): "first" | "second" | null => {
    if (selected === null || !canChoose) return null;
    if (index === (selected + firstDir + CELL_COUNT) % CELL_COUNT) return "first";
    if (index === (selected + secondDir + CELL_COUNT) % CELL_COUNT) return "second";
    return null;
  };

  const reset = (fresh = true) => {
    hints.reset();
    rewind(fresh);
    setTip(null);
    setSelected(null);
    setAnimation(null);
  };

  const suggest = useCallback(() => {
    if (!canChoose) return;
    const move = chooseComputerMove(game, () => 0, "Khó");
    if (!move) return;
    clearError();
    setTip(move);
    setSelected(move.cell);
  }, [canChoose, game, clearError]);
  useLiveBoard("o-an-quan", mode, history, loaded, selected, busy, game.over, suggest);
  const turnPlayer: Player = step ? step.player : game.turn;
  let caption: string;
  if (step) {
    caption = describeStep(step, mode);
  } else if (game.over) {
    const [a, b] = game.scores;
    caption =
      a === b
        ? `Hết ván: hoà nhau ${a} – ${b}.`
        : `Hết ván: ${playerName(a > b ? 0 : 1, mode)} thắng ${Math.max(a, b)} – ${Math.min(a, b)}!`;
  } else if (computerTurn) {
    caption = "Chú Tễu đang nghĩ nước đi…";
  } else if (tip) {
    const gain = playMove(game, tip).next.scores[game.turn] - game.scores[game.turn];
    caption =
      "Tễu gợi ý ô " +
      cellNumber(tip.cell) +
      ". Chọn hướng có ngôi sao" +
      (gain > 0 ? " để ghi " + gain + " điểm." : " để mở đường cho lượt sau.");
  } else if (selected !== null) {
    caption = `Đã chọn ô ${cellNumber(selected)}. Bây giờ chọn hướng rải quân.`;
  } else {
    caption = `Lượt của ${playerName(game.turn, mode)}: chạm vào một ô có quân ở hàng của mình.`;
  }

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-7xl flex-col px-3 py-4 md:px-8 md:py-6">
      <Confetti burst={game.over && !busy ? 1 : 0} />
      <BoardHeader
        title="Ô ăn quan"
        id="o-an-quan"
        mode={mode}
        speed={speed}
        setSpeed={setSpeed}
        confirmReset={hasMoves && !game.over}
        reset={() => reset()}
      >
        <HowToPlay />
      </BoardHeader>
      {!game.over && (
        <BoardTools
          mode={mode}
          level={level}
          setLevel={setLevel}
          canChoose={canChoose}
          canUndo={hasMoves}
          saved={saved}
          busy={busy}
          onHint={suggest}
          onUndo={() => reset(false)}
          onSkip={() => {
            if (animation) setAnimation({ ...animation, index: animation.steps.length - 1 });
          }}
        />
      )}

      <section className="sticky top-16 z-10 -mx-3 mt-3 border-b-2 border-dashed border-ink/30 bg-background px-3 py-3 md:-mx-8 md:px-8">
        <div className="grid grid-cols-2 gap-2 md:gap-4">
          {([0, 1] as const).map((player) => (
            <div
              key={player}
              className={
                (player === 0 ? "border-primary " : "border-jade ") +
                (turnPlayer === player && !game.over
                  ? "-translate-y-0.5 bg-card shadow-[0_4px_0_var(--ink)] "
                  : "bg-card/50 opacity-80 ") +
                "hand-cut relative flex items-center justify-between gap-2 border-2 px-3 py-2 transition-transform md:px-5 md:py-3"
              }
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold md:text-lg">
                  {playerName(player, mode)}
                </p>
                <p className="text-xs text-muted-foreground md:text-sm">
                  {turnPlayer === player && !game.over ? "Đang đến lượt" : "Chờ lượt"}
                </p>
              </div>
              <ScoreBurst score={scores[player]} enabled={!game.over} />
              <p
                key={scores[player]}
                className={
                  (player === 0 ? "text-primary " : "text-jade ") +
                  "brand-wordmark animate-pop-in shrink-0 text-3xl md:text-5xl"
                }
                aria-label={`Điểm của ${playerName(player, mode)}: ${scores[player]}`}
              >
                {scores[player]}
              </p>
            </div>
          ))}
        </div>

        <p
          aria-live="polite"
          data-testid="caption"
          data-reward={step?.kind === "capture"}
          className="move-caption hand-cut mt-3 flex min-h-12 items-center gap-3 border-2 border-ink bg-accent px-4 py-2.5 text-base leading-snug font-semibold text-accent-foreground md:min-h-14 md:text-xl"
        >
          {step && step.hand > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground md:text-base">
              <Hand className="h-4 w-4" /> {step.hand}
            </span>
          ) : null}
          <span key={animation?.index ?? caption} className="step-in">
            {hints.muted && !hints.visible && hints.error ? hints.error : caption}
          </span>
        </p>

        {selected !== null && canChoose ? (
          <div className="mt-3 grid animate-rise grid-cols-2 gap-2 md:gap-4">
            <Button
              size="lg"
              className="h-14 rounded-2xl text-base md:text-lg"
              onClick={() => start(selected, firstDir)}
            >
              {tip?.dir === firstDir && <span className="text-xl text-nghe">★</span>}
              <ArrowUp className="md:hidden" />
              <ArrowLeft className="hidden md:block" />
              <span className="md:hidden">Rải lên trên</span>
              <span className="hidden md:inline">Rải sang trái</span>
            </Button>
            <Button
              size="lg"
              className="h-14 rounded-2xl text-base md:text-lg"
              onClick={() => start(selected, secondDir)}
            >
              <span className="md:hidden">Rải xuống dưới</span>
              <span className="hidden md:inline">Rải sang phải</span>
              {tip?.dir === secondDir && <span className="text-xl text-nghe">★</span>}
              <ArrowDown className="md:hidden" />
              <ArrowRight className="hidden md:block" />
            </Button>
          </div>
        ) : null}

        {game.over && !busy ? (
          <Button
            size="lg"
            className="mt-3 h-14 w-full rounded-2xl text-lg"
            onClick={() => reset()}
          >
            <RotateCcw /> Chơi ván mới
          </Button>
        ) : null}
      </section>

      <TeuFeedback hints={hints} onExample={suggest} />
      <section className="mt-5 flex flex-1 items-start justify-center">
        <div
          role="group"
          aria-label="Bàn chơi Ô ăn quan"
          className="wood-grain grid w-full max-w-md grid-cols-2 gap-2 rounded-[2.5rem] border-[3px] border-ink p-2.5 shadow-[0_8px_0_var(--wood-deep)] md:max-w-none md:grid-cols-7 md:gap-3 md:rounded-[8rem] md:p-4"
        >
          {board.map((cell, index) => (
            <BoardCell
              key={index}
              index={index}
              cell={cell}
              mode={mode}
              focus={step?.cell === index ? step : null}
              stepKey={animation?.index ?? -1}
              selected={selected === index}
              hint={hintFor(index)}
              canChoose={canChoose}
              selectable={canChoose && ownerOf(index) === game.turn && cell.dan > 0}
              onSelect={() => {
                if (!canChoose) return;
                if (ownerOf(index) !== game.turn || !cell.dan) {
                  const legal = cellsOf(game.turn).find((i) => i !== selected && board[i]?.dan);
                  const reason = isQuanCell(index)
                    ? "Ô quan."
                    : ownerOf(index) !== game.turn
                      ? "Sai hàng."
                      : "Ô trống.";
                  if (legal !== undefined)
                    hints.mistake(
                      reason,
                      "ô " + cellNumber(legal) + (game.turn === 0 ? " đỏ" : " xanh"),
                    );
                  else if (selected !== null) hints.mistake(reason, "hướng rải");
                  return;
                }
                clearError();
                setTip(null);
                setSelected(selected === index ? null : index);
              }}
            />
          ))}
        </div>
      </section>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Mỗi quân dân tính 1 điểm, mỗi quan tính {QUAN_VALUE} điểm. Hàng của {playerName(0, mode)}: ô{" "}
        {cellsOf(0).map(cellNumber).join(", ")} viền đỏ; hàng của {playerName(1, mode)} viền xanh.
      </p>
    </main>
  );
}

function BoardCell({
  index,
  cell,
  mode,
  focus,
  stepKey,
  selected,
  hint,
  canChoose,
  selectable,
  onSelect,
}: {
  index: number;
  cell: Cell;
  mode: Mode;
  focus: Step | null;
  stepKey: number;
  selected: boolean;
  hint: "first" | "second" | null;
  canChoose: boolean;
  selectable: boolean;
  onSelect: () => void;
}) {
  const quanCell = isQuanCell(index);
  const owner = ownerOf(index);
  const shown = Math.min(cell.dan, 15);
  const justDropped = focus?.kind === "drop";
  const captured = focus?.kind === "capture";

  const frame =
    (CELL_POSITION[index] ?? "") +
    " cell-hollow relative flex items-center justify-between gap-2 border-2 bg-card px-3 py-2 text-left transition-colors md:flex-col md:justify-center md:px-2 md:py-3 " +
    (quanCell
      ? `${QUAN_SHAPE[index] ?? ""} min-h-24 justify-center border-hairline md:min-h-0 `
      : "min-h-[4.75rem] rounded-2xl md:min-h-[clamp(6.5rem,13vw,11rem)] ") +
    (owner === 0 ? "border-primary/50 " : owner === 1 ? "border-jade/50 " : "") +
    (focus ? "animate-cell-pop border-foreground bg-ember-soft " : "") +
    (captured ? "bg-jade-soft " : "") +
    (selected ? "border-ink bg-nghe ring-4 ring-ink/50 " : "") +
    (hint ? "border-dashed border-ink bg-ember-soft " : "") +
    (selectable && !selected ? "animate-beckon cursor-pointer hover:bg-ember-soft " : "");

  const content = (
    <>
      {!quanCell && (
        <span aria-hidden className="absolute top-1 left-2 text-xs font-bold text-muted-foreground">
          Ô {cellNumber(index)}
        </span>
      )}
      <div className="flex flex-1 flex-wrap content-center items-center gap-1 md:flex-none md:justify-center md:gap-1.5">
        {cell.quan > 0 ? (
          <span className="pebble flex h-10 w-14 items-center justify-center rounded-[48%_52%_45%_55%/55%_48%_52%_45%] border-2 border-ink bg-primary text-xs font-bold tracking-wide text-primary-foreground uppercase md:h-14 md:w-20 md:text-sm">
            Quan
          </span>
        ) : null}
        {Array.from({ length: shown }, (_, dot) => (
          <span
            key={dot === shown - 1 && justDropped ? `new-${stepKey}` : dot}
            className={
              (dot === shown - 1 && justDropped ? "animate-stone-in " : "") +
              (PEBBLES[(dot + index * 2) % PEBBLES.length] ?? "") +
              " pebble h-3.5 w-4 md:h-[clamp(0.85rem,1.5vw,1.25rem)] md:w-[clamp(1rem,1.75vw,1.45rem)]"
            }
          />
        ))}
        {cell.dan > shown ? <span className="text-sm font-bold text-stone">+</span> : null}
      </div>
      <span className="brand-wordmark shrink-0 text-3xl leading-none md:text-[clamp(1.75rem,3.2vw,3rem)]">
        {cell.dan + cell.quan * QUAN_VALUE}
      </span>
      {focus?.kind === "pickup" ? (
        <span className="absolute -top-3 left-2 inline-flex animate-lift items-center gap-1 rounded-full border-2 border-ink bg-nghe px-2.5 py-0.5 text-sm font-bold">
          <Hand className="h-4 w-4" /> {focus.amount}
        </span>
      ) : null}
      {hint ? (
        <span className="absolute -top-3 right-2 animate-pop-in rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold md:text-sm">
          <span className="md:hidden">{hint === "first" ? "Rải lên" : "Rải xuống"}</span>
          <span className="hidden md:inline">{hint === "first" ? "Rải trái" : "Rải phải"}</span>
        </span>
      ) : null}
      {captured && focus ? (
        <span
          data-capture
          className="capture-flash absolute inset-0 grid place-items-center rounded-[inherit] border-4 border-nghe bg-ma text-3xl font-black text-ink md:text-5xl"
        >
          +{focus.amount}
        </span>
      ) : null}
    </>
  );

  return (
    <button
      type="button"
      disabled={!canChoose}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={
        quanCell
          ? `Ô quan: ${cell.quan > 0 ? "còn quan, " : "đã mất quan, "}${cell.dan} quân dân`
          : `Ô ${cellNumber(index)} của ${playerName(owner ?? 0, mode)}: ${cell.dan} quân`
      }
      className={frame + "disabled:cursor-default"}
    >
      {content}
    </button>
  );
}

function HowToPlay() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full">
          <CircleHelp /> Cách chơi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="brand-wordmark text-3xl">Cách chơi Ô ăn quan</DialogTitle>
          <DialogDescription>Năm bước ngắn gọn, ai cũng chơi được.</DialogDescription>
        </DialogHeader>
        <ol className="list-decimal space-y-3 pl-5 text-base leading-relaxed">
          <li>Bàn có 10 ô dân (mỗi ô 5 quân) và 2 ô quan ở hai đầu. Mỗi người giữ một hàng 5 ô.</li>
          <li>
            Đến lượt, em chạm vào một ô có quân ở hàng của mình, rồi chọn hướng. Quân được rải lần
            lượt, mỗi ô 1 quân.
          </li>
          <li>
            Rải hết mà ô kế tiếp có quân thì bốc tiếp ô đó để rải. Nếu ô kế tiếp là ô quan thì hết
            lượt.
          </li>
          <li>
            Rải hết mà ô kế tiếp trống, ô sau nữa có quân thì em được ăn hết quân ở ô đó. Quan còn
            non (bên cạnh chưa đủ 5 quân dân) thì chưa được ăn.
          </li>
          <li>
            Khi cả hai quan bị ăn thì hết ván. Quân dân tính 1 điểm, quan tính 10 điểm. Ai nhiều
            điểm hơn thì thắng.
          </li>
        </ol>
        <p className="text-sm text-muted-foreground">
          Nếu hàng của em hết quân, em trả 5 điểm để rải lại mỗi ô 1 quân rồi chơi tiếp.
        </p>
      </DialogContent>
    </Dialog>
  );
}
