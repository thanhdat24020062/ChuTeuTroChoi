import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  EyeOff,
  RotateCcw,
  Sparkles,
  Star,
  ThumbsUp,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import teuAsset from "@/assets/chu-teu-body.webp.asset.json";

import { ScoreBurst } from "@/components/ScoreBurst";
import { Confetti } from "@/components/Confetti";
import { GameIntro } from "@/components/GameIntro";
import { boardSearch, type BoardMode as Mode } from "@/lib/folk-games";
import { GameFacts } from "@/components/GameFacts";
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
  chooseComputerMove,
  colOf,
  countPieces,
  createGame,
  legalMoves,
  MOVE_RATINGS,
  opponentOf,
  pieceAt,
  playMove,
  POINT_COUNT,
  reviewMove,
  rowOf,
  type GameState,
  type Move,
  type MoveRating,
  type MoveReview,
  type Piece,
  type Player,
  type Step,
} from "@/lib/coganh";

export const Route = createFileRoute("/co-ganh")({
  validateSearch: boardSearch,
  head: () => ({
    meta: [
      { title: "Cờ gánh — Chú Tễu AI" },
      {
        name: "description",
        content:
          "Chơi Cờ gánh trên bàn cờ to rõ: mỗi nước đi diễn ra chậm rãi kèm lời giải thích gánh và chẹt, chơi hai người hoặc đấu với chú Tễu.",
      },
      { property: "og:title", content: "Cờ gánh — Chú Tễu AI" },
      {
        property: "og:description",
        content: "Bàn Cờ gánh to rõ, có hướng dẫn cách chơi và từng nước đi được giải thích.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CoGanh,
});

type Speed = "slow" | "normal" | "fast";
type Animation = { steps: Step[]; next: GameState; index: number; review: MoveReview };
type Reviews = {
  count: number;
  last: MoveReview | null;
  byPlayer: Record<Player, MoveReview | null>;
};

const NO_REVIEWS: Reviews = { count: 0, last: null, byPlayer: { 0: null, 1: null } };

const RATING: Record<
  MoveRating,
  { label: string; short: string; icon: LucideIcon; tone: string; meaning: string }
> = {
  genius: {
    label: "Nước đi thiên tài",
    short: "Thiên tài",
    icon: Sparkles,
    tone: "bg-jade text-background",
    meaning:
      "Nước tốt nhất, hơn hẳn mọi nước khác, lại dám bỏ qua món lợi trước mắt để được lợi lớn hơn.",
  },
  great: {
    label: "Nước đi hay",
    short: "Hay",
    icon: Star,
    tone: "bg-jade-soft text-jade",
    meaning: "Nước tốt nhất và hơn hẳn mọi nước khác.",
  },
  best: {
    label: "Nước đi chuẩn",
    short: "Chuẩn",
    icon: Check,
    tone: "bg-foreground text-background",
    meaning: "Không có nước nào tốt hơn nước này.",
  },
  good: {
    label: "Nước đi tốt",
    short: "Tốt",
    icon: ThumbsUp,
    tone: "bg-accent text-accent-foreground",
    meaning: "Nước ổn, chỉ kém nước tốt nhất chừng một quân.",
  },
  miss: {
    label: "Nước đi bỏ lỡ",
    short: "Bỏ lỡ",
    icon: EyeOff,
    tone: "bg-ember-soft text-foreground",
    meaning: "Có nước lợi hơn hẳn mà chưa thấy, nhưng mình chưa bị thiệt.",
  },
  blunder: {
    label: "Nước đi sai lầm",
    short: "Sai lầm",
    icon: TriangleAlert,
    tone: "bg-destructive text-destructive-foreground",
    meaning: "Có nước tốt hơn hẳn, còn nước này làm mình mất quân sau vài lượt.",
  },
};

function describeReview(review: MoveReview, mode: Mode): string {
  const enemy = playerName(opponentOf(review.player), mode);
  switch (review.rating) {
    case "genius":
      return "Tuyệt vời! Bỏ qua món lợi trước mắt để lấy món lợi lớn hơn, ít ai nghĩ ra nước này.";
    case "great":
      return "Hay lắm! Đây là nước tốt nhất, hơn hẳn các nước khác.";
    case "best":
      return "Chuẩn rồi! Không có nước nào tốt hơn nước này.";
    case "good":
      return "Nước này ổn, chỉ kém nước tốt nhất một chút.";
    case "miss":
      return review.bestFlips > review.flips
        ? `Tiếc quá! Có nước khác bắt được ngay ${review.bestFlips} quân mà chưa thấy.`
        : "Tiếc quá! Có nước khác lợi hơn hẳn sau vài lượt.";
    case "blunder":
      return `Ôi, sai rồi! Nước này để ${enemy} bắt lại quân trong mấy lượt tới.`;
  }
}

function RatingBadge({ rating, short = false }: { rating: MoveRating; short?: boolean }) {
  const { label, short: shortLabel, icon: Icon, tone } = RATING[rating];
  return (
    <span
      className={
        tone +
        " inline-flex items-center gap-1 rounded-full font-bold whitespace-nowrap " +
        (short ? "px-2 py-0.5 text-xs md:text-sm" : "px-3 py-1 text-sm md:text-base")
      }
    >
      <Icon className={short ? "size-3.5" : "size-4"} aria-hidden />
      {short ? shortLabel : label}
    </span>
  );
}

const SPEED_MS: Record<Speed, number> = { slow: 1500, normal: 950, fast: 550 };
const SPEED_LABEL: Record<Speed, string> = { slow: "Chậm", normal: "Vừa", fast: "Nhanh" };
const COLOR_NAME: Record<Player, string> = { 0: "quân đỏ", 1: "quân xanh" };

function playerName(player: Player, mode: Mode): string {
  if (mode === "computer") {
    return player === 0 ? "Bạn" : "Chú Tễu";
  }
  return player === 0 ? "Người chơi 1" : "Người chơi 2";
}

function describeStep(step: Step, mode: Mode, result: GameState["result"]): string {
  const name = playerName(step.player, mode);
  const enemy = playerName(opponentOf(step.player), mode);
  const count = step.flipped.length;
  switch (step.kind) {
    case "pick":
      return `${name} chọn quân đang sáng và sẽ đi sang điểm trống bên cạnh.`;
    case "move":
      return `${name} đi quân theo đường kẻ sang điểm mới.`;
    case "ganh":
      return `Gánh! Quân vừa đi đứng giữa ${count} quân của ${enemy}, nên ${count} quân đó đổi thành ${COLOR_NAME[step.player]}.`;
    case "chet":
      return `Chẹt! ${count} quân của ${enemy} bị kẹp giữa hai quân của ${name}, nên đổi thành ${COLOR_NAME[step.player]}.`;
    case "quiet":
      return "Nước này không gánh, không chẹt được quân nào. Hết lượt.";
    case "gameover":
      return result?.reason === "blocked"
        ? `${enemy} không còn nước nào để đi. Hết ván!`
        : `${enemy} không còn quân nào. Hết ván!`;
  }
}

function pointLabel(index: number, piece: Piece, mode: Mode): string {
  const where = `Điểm hàng ${rowOf(index) + 1} cột ${colOf(index) + 1}`;
  return piece === null ? `${where}: trống` : `${where}: quân của ${playerName(piece, mode)}`;
}

function CoGanh() {
  const { mode } = Route.useSearch();
  if (!mode) return <GameIntro id="co-ganh" />;
  return <BoardGame key={mode} mode={mode} />;
}

function BoardGame({ mode }: { mode: Mode }) {
  const [game, setGame] = useState<GameState>(() => createGame());
  const [speed, setSpeed] = useState<Speed>("slow");
  const [selected, setSelected] = useState<number | null>(null);
  const [animation, setAnimation] = useState<Animation | null>(null);
  const [reviews, setReviews] = useState<Reviews>(NO_REVIEWS);

  const step = animation ? (animation.steps[animation.index] ?? null) : null;
  const board = step ? step.board : game.board;
  const busy = animation !== null;
  const over = game.result !== null;
  const computerTurn = mode === "computer" && game.turn === 1 && !over;
  const canChoose = !busy && !over && !computerTurn;
  const moves = canChoose ? legalMoves(game) : [];
  const targets = selected === null ? [] : moves.filter((move) => move.from === selected);

  const start = useCallback(
    (move: Move) => {
      const { steps, next } = playMove(game, move);
      setSelected(null);
      setAnimation({ steps, next, index: 0, review: reviewMove(game, move) });
    },
    [game],
  );

  // Show the move one step at a time so everyone can follow it.
  useEffect(() => {
    if (!animation) return;
    const timer = window.setTimeout(() => {
      if (animation.index + 1 < animation.steps.length) {
        setAnimation({ ...animation, index: animation.index + 1 });
      } else {
        const { review } = animation;
        setGame(animation.next);
        setAnimation(null);
        // Chú Tễu gives his verdict once the move has fully played out.
        setReviews((previous) => ({
          count: previous.count + 1,
          last: review,
          byPlayer: { ...previous.byPlayer, [review.player]: review },
        }));
      }
    }, SPEED_MS[speed]);
    return () => window.clearTimeout(timer);
  }, [animation, speed]);

  // The computer waits long enough for the verdict on the last move to be read.
  useEffect(() => {
    if (!computerTurn || busy) return;
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(game);
      if (move) start(move);
    }, 1400 + SPEED_MS[speed]);
    return () => window.clearTimeout(timer);
  }, [busy, computerTurn, game, speed, start]);

  // A wooden knock for a move, a drum when pieces are won, a fanfare at the end.
  useEffect(() => {
    if (!step) return;
    if (step.kind === "ganh" || step.kind === "chet") playSound("trong");
    else if (step.kind === "gameover") playSound("thang");
    else if (step.kind === "move") playSound("mo");
  }, [step]);

  const reset = () => {
    setGame(createGame());
    setSelected(null);
    setAnimation(null);
    setReviews(NO_REVIEWS);
  };

  const turnPlayer: Player = step ? step.player : game.turn;
  let caption: string;
  if (step) {
    caption = describeStep(step, mode, animation?.next.result ?? null);
  } else if (game.result) {
    const winner = playerName(game.result.winner, mode);
    const loser = playerName(opponentOf(game.result.winner), mode);
    caption =
      game.result.reason === "blocked"
        ? `Hết ván: ${winner} thắng vì ${loser} không còn nước đi!`
        : `Hết ván: ${winner} thắng, cả bàn cờ đã về một màu!`;
  } else if (computerTurn) {
    caption = "Chú Tễu đang nghĩ nước đi…";
  } else if (selected !== null) {
    caption = "Đã chọn quân. Bây giờ chạm vào một điểm trống đang sáng để đi tới.";
  } else {
    caption = `Lượt của ${playerName(game.turn, mode)} (${COLOR_NAME[game.turn]}): chạm vào một quân của mình.`;
  }

  const toggle = (active: boolean) =>
    active
      ? "rounded-full bg-foreground px-3.5 py-1.5 text-sm font-semibold text-background"
      : "rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground";

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-7xl flex-col px-3 py-4 md:px-8 md:py-6">
      <Confetti burst={over && !busy ? 1 : 0} />
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Link
            to="/kho-tro-choi"
            className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Kho trò chơi
          </Link>
          <h1 className="wood-sign text-2xl md:text-3xl">Cờ gánh</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Kiểu chơi"
            className="flex rounded-full border-2 border-ink bg-card p-1"
          >
            <Link to="/co-ganh" replace search={{ mode: "two" }} className={toggle(mode === "two")}>
              Hai người
            </Link>
            <Link
              to="/co-ganh"
              replace
              search={{ mode: "computer" }}
              className={toggle(mode === "computer")}
            >
              Đấu với chú Tễu
            </Link>
          </div>

          <div
            role="group"
            aria-label="Tốc độ đi quân"
            className="flex rounded-full border-2 border-ink bg-card p-1"
          >
            {(["slow", "normal", "fast"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={toggle(speed === value)}
                onClick={() => setSpeed(value)}
              >
                {SPEED_LABEL[value]}
              </button>
            ))}
          </div>

          <HowToPlay />

          <Button variant="outline" className="rounded-full" onClick={() => reset()}>
            <RotateCcw /> Ván mới
          </Button>
        </div>
      </header>

      <GameFacts gameId="co-ganh" />

      <section className="sticky top-16 z-10 -mx-3 mt-3 border-b-2 border-dashed border-ink/30 bg-background px-3 py-3 md:-mx-8 md:px-8">
        <div className="grid grid-cols-2 gap-2 md:gap-4">
          {([0, 1] as const).map((player) => (
            <div
              key={player}
              className={
                (player === 0 ? "border-primary " : "border-jade ") +
                (turnPlayer === player && !over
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
                  {turnPlayer === player && !over ? "Đang đến lượt" : "Chờ lượt"}
                </p>
                {reviews.byPlayer[player] ? (
                  <p className="mt-1" data-testid={`last-rating-${player}`}>
                    <span className="sr-only">Nước vừa đi: </span>
                    <RatingBadge rating={reviews.byPlayer[player].rating} short />
                  </p>
                ) : null}
              </div>
              <ScoreBurst
                score={countPieces(board, player)}
                unit="quân"
                enabled={!!step || !!reviews.count}
              />
              <p
                key={countPieces(board, player)}
                className={
                  (player === 0 ? "text-primary " : "text-jade ") +
                  "brand-wordmark animate-pop-in shrink-0 text-3xl md:text-5xl"
                }
                aria-label={`Số quân của ${playerName(player, mode)}: ${countPieces(board, player)}`}
              >
                {countPieces(board, player)}
              </p>
            </div>
          ))}
        </div>

        <p
          aria-live="polite"
          data-testid="caption"
          data-reward={step?.kind === "ganh" || step?.kind === "chet"}
          className="move-caption hand-cut mt-3 flex min-h-12 items-center gap-3 border-2 border-ink bg-accent px-4 py-2.5 text-base leading-snug font-semibold text-accent-foreground md:min-h-14 md:text-xl"
        >
          <span key={animation?.index ?? caption} className="step-in">
            {caption}
          </span>
        </p>

        <div
          aria-live="polite"
          data-testid="verdict"
          className="hand-cut mt-2 flex min-h-16 items-center gap-3 border-2 border-ink bg-card px-3 py-2 md:min-h-20 md:px-4"
        >
          <img
            src={teuAsset.url}
            alt=""
            width={56}
            height={56}
            className="size-11 shrink-0 rounded-full border-2 border-ink bg-nghe object-cover object-top md:size-14"
          />
          {reviews.last ? (
            <div key={reviews.count} className="min-w-0 animate-rise">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold md:text-base">
                <span>Chú Tễu chấm nước của {playerName(reviews.last.player, mode)}:</span>
                <RatingBadge rating={reviews.last.rating} />
              </p>
              <p className="mt-1 text-sm leading-snug md:text-lg">
                {describeReview(reviews.last, mode)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground md:text-base">
              Sau mỗi nước đi của cả hai bên, chú Tễu sẽ chấm nước đi đó ở đây.
            </p>
          )}
        </div>

        {over && !busy ? (
          <Button
            size="lg"
            className="mt-3 h-14 w-full rounded-2xl text-lg"
            onClick={() => reset()}
          >
            <RotateCcw /> Chơi ván mới
          </Button>
        ) : null}
      </section>

      <section className="mt-5 flex flex-1 items-start justify-center">
        <div
          role="group"
          aria-label="Bàn cờ gánh"
          className="wood-grain relative aspect-square w-[min(100%,max(21rem,calc(100dvh_-_24rem)))] rounded-[2rem] border-[3px] border-ink shadow-[0_8px_0_var(--wood-deep)] md:rounded-[3rem]"
        >
          <BoardLines />
          {Array.from({ length: POINT_COUNT }, (_, index) => {
            const piece = pieceAt(board, index);
            const movable = moves.some((move) => move.from === index);
            const target = targets.find((move) => move.to === index);
            return (
              <BoardPoint
                key={index}
                index={index}
                piece={piece}
                label={pointLabel(index, piece, mode)}
                step={step}
                stepKey={animation?.index ?? -1}
                selected={selected === index}
                movable={movable}
                isTarget={target !== undefined}
                onPress={() => {
                  if (target) start(target);
                  else if (movable) setSelected(selected === index ? null : index);
                }}
              />
            );
          })}
        </div>
      </section>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Quân đi từng bước theo đường kẻ. Con số ở trên là số quân mỗi bên đang có. Ai đổi được hết
        quân của bạn chơi thành quân mình thì thắng.
      </p>
    </main>
  );
}

function BoardLines() {
  const at = (n: number) => 10 + 20 * n;
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full text-ink">
      <g stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.8">
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <line x1={at(0)} y1={at(n)} x2={at(4)} y2={at(n)} />
            <line x1={at(n)} y1={at(0)} x2={at(n)} y2={at(4)} />
          </g>
        ))}
        <line x1={at(0)} y1={at(0)} x2={at(4)} y2={at(4)} />
        <line x1={at(4)} y1={at(0)} x2={at(0)} y2={at(4)} />
        <polygon
          points={`${at(2)},${at(0)} ${at(4)},${at(2)} ${at(2)},${at(4)} ${at(0)},${at(2)}`}
        />
      </g>
    </svg>
  );
}

function PieceDisc({ player, className = "" }: { player: Player; className?: string }) {
  return (
    <span
      className={
        (player === 0 ? "bg-primary " : "bg-jade ") +
        "piece-3d flex items-center justify-center rounded-full border-2 border-ink " +
        className
      }
    >
      {player === 1 ? (
        <span className="size-[42%] rounded-full border-[3px] border-card/80" />
      ) : null}
    </span>
  );
}

function BoardPoint({
  index,
  piece,
  label,
  step,
  stepKey,
  selected,
  movable,
  isTarget,
  onPress,
}: {
  index: number;
  piece: Piece;
  label: string;
  step: Step | null;
  stepKey: number;
  selected: boolean;
  movable: boolean;
  isTarget: boolean;
  onPress: () => void;
}) {
  const picking = step?.kind === "pick";
  const sliding = step?.kind === "move" && step.to === index;
  const flipping = step ? step.flipped.includes(index) : false;
  const lit = selected || (picking && step.from === index);
  const beckoning = isTarget || (picking && step.to === index);
  const justMoved = step !== null && !picking && step.to === index;

  const slideStyle: CSSProperties | undefined =
    sliding && step
      ? ({
          "--dx": colOf(step.from) - colOf(step.to),
          "--dy": rowOf(step.from) - rowOf(step.to),
        } as CSSProperties)
      : undefined;

  return (
    <button
      type="button"
      data-capture={flipping ? true : undefined}
      disabled={!movable && !isTarget}
      onClick={onPress}
      aria-label={label}
      aria-pressed={piece !== null ? selected : undefined}
      style={{ left: `${10 + 20 * colOf(index)}%`, top: `${10 + 20 * rowOf(index)}%` }}
      className={
        "absolute flex size-[15%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default " +
        (sliding || flipping ? "z-10 " : "") +
        (movable || isTarget ? "cursor-pointer " : "")
      }
    >
      {piece === null ? (
        <span
          className={
            beckoning
              ? "size-[60%] animate-beckon rounded-full border-[3px] border-dashed border-ink bg-nghe"
              : "size-[20%] rounded-full bg-stone/70"
          }
        />
      ) : (
        <span
          key={sliding || flipping ? `step-${stepKey}` : "still"}
          style={slideStyle}
          className={
            "block size-full rounded-full " +
            (sliding ? "animate-piece-slide " : "") +
            (flipping ? "animate-piece-flip capture-glow " : "") +
            (lit ? "ring-4 ring-foreground ring-offset-2 ring-offset-board " : "") +
            (justMoved && !lit ? "ring-4 ring-foreground/40 " : "") +
            (movable && !selected ? "animate-beckon " : "")
          }
        >
          <PieceDisc player={piece} className="size-full" />
        </span>
      )}
    </button>
  );
}

function Diagram({ before, after, label }: { before: Piece[]; after: Piece[]; label: string }) {
  const row = (pieces: Piece[]) => (
    <span className="flex items-center gap-1.5 rounded-full bg-board px-2 py-1.5">
      {pieces.map((piece, index) =>
        piece === null ? (
          <span key={index} className="flex size-7 items-center justify-center">
            <span className="size-2 rounded-full bg-stone/70" />
          </span>
        ) : (
          <PieceDisc key={index} player={piece} className="size-7" />
        ),
      )}
    </span>
  );
  return (
    <span role="img" aria-label={label} className="mt-2 flex flex-wrap items-center gap-2">
      {row(before)}
      <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      {row(after)}
    </span>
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
          <DialogTitle className="brand-wordmark text-3xl">Cách chơi Cờ gánh</DialogTitle>
          <DialogDescription>
            Trò chơi cho hai người. Quân bị bắt không mất đi mà đổi màu.
          </DialogDescription>
        </DialogHeader>
        <ol className="list-decimal space-y-4 pl-5 text-base leading-relaxed">
          <li>
            Bàn cờ có 25 điểm nối với nhau bằng đường kẻ. Mỗi bên có 8 quân: một bên quân đỏ, một
            bên quân xanh. Điểm chính giữa để trống.
          </li>
          <li>
            Hai bên thay nhau đi. Mỗi lượt đi một quân, một bước, theo đường kẻ, sang điểm trống
            ngay bên cạnh. Chỉ đi chéo được ở những điểm có đường kẻ chéo.
          </li>
          <li>
            <strong>Gánh:</strong> đi quân của mình vào giữa hai quân của bạn chơi trên cùng một
            đường thẳng. Cả hai quân đó đổi thành quân của mình. Một nước có thể gánh nhiều cặp cùng
            lúc.
            <Diagram
              label="Quân đỏ đi vào giữa hai quân xanh, hai quân xanh đổi thành quân đỏ"
              before={[1, null, 1]}
              after={[0, 0, 0]}
            />
          </li>
          <li>
            <strong>Chẹt:</strong> đi quân của mình tới để kẹp một quân của bạn chơi vào giữa hai
            quân của mình trên cùng một đường thẳng. Quân bị kẹp đổi thành quân của mình.
            <Diagram
              label="Hai quân đỏ kẹp một quân xanh ở giữa, quân xanh đổi thành quân đỏ"
              before={[0, 1, null]}
              after={[0, 0, 0]}
            />
          </li>
          <li>
            Ai đổi được hết quân của bạn chơi thành quân mình thì thắng. Nếu đến lượt mà không còn
            nước nào để đi thì thua.
          </li>
        </ol>
        <div>
          <h3 className="text-base font-semibold">Chú Tễu chấm nước đi</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Sau mỗi nước đi của cả hai bên, chú Tễu nhìn trước vài lượt rồi chấm theo sáu mức:
          </p>
          <ul className="mt-3 space-y-2.5">
            {MOVE_RATINGS.map((rating) => (
              <li
                key={rating}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-snug"
              >
                <RatingBadge rating={rating} />
                <span className="min-w-0 flex-1 basis-48">{RATING[rating].meaning}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-muted-foreground">
          Trên bàn chơi: chạm vào một quân của mình đang nhấp nháy, rồi chạm vào điểm trống đang
          sáng để đi tới. Chọn tốc độ Chậm để xem rõ từng bước.
        </p>
      </DialogContent>
    </Dialog>
  );
}
