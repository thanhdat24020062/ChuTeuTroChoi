import { TeuFeedback } from "@/components/TeuFeedback";
import { useTeuFeedback } from "@/hooks/use-teu-feedback";
import { ganhCue } from "@/lib/teu-feedback";
import { useLiveBoard } from "@/hooks/use-live-board";
import { useBoardSession } from "@/hooks/use-board-session";
import { BoardTools } from "@/components/BoardTools";
import * as rules from "@/lib/coganh";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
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
  chooseComputerMove,
  colOf,
  countPieces,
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
  } = useBoardSession("co-ganh", mode, rules);
  const hints = useTeuFeedback();
  const { say, clearError } = hints;
  const [tip, setTip] = useState<rules.Move | null>(null);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [selected, setSelected] = useState<number | null>(null);
  const [animation, setAnimation] = useState<Animation | null>(null);
  const [reviews, setReviews] = useState<Reviews>(NO_REVIEWS);

  const step = animation ? (animation.steps[animation.index] ?? null) : null;
  const board = step ? step.board : game.board;
  const busy = animation !== null;
  const over = game.result !== null;
  const computerTurn = mode === "computer" && game.turn === 1 && !over;
  const canChoose = loaded && !busy && !over && !computerTurn;
  const moves = canChoose ? legalMoves(game) : [];
  const targets = selected === null ? [] : moves.filter((move) => move.from === selected);

  const start = useCallback(
    (move: Move) => {
      clearError();
      const { steps, next } = playMove(game, move);
      remember(move, game.turn, {
        points: countPieces(next.board, game.turn) - countPieces(game.board, game.turn),
        scores: [countPieces(next.board, 0), countPieces(next.board, 1)],
        over: !!next.result,
      });
      setTip(null);
      setSelected(null);
      setAnimation({ steps, next, index: 0, review: reviewMove(game, move) });
    },
    [game, remember, clearError],
  );

  // Show the move one step at a time so everyone can follow it.
  useEffect(() => {
    if (!animation) return;
    const timer = window.setTimeout(() => {
      if (animation.index + 1 < animation.steps.length) {
        setAnimation({ ...animation, index: animation.index + 1 });
      } else {
        const { review } = animation;
        finish(animation.next, !!animation.next.result);
        say(ganhCue(mode, animation.steps, animation.next));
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
  }, [animation, speed, finish, mode, say]);

  // The computer waits long enough for the verdict on the last move to be read.
  useEffect(() => {
    if (!computerTurn || busy) return;
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(game, Math.random, level);
      if (move) start(move);
    }, 1400 + SPEED_MS[speed]);
    return () => window.clearTimeout(timer);
  }, [busy, computerTurn, game, speed, start, level]);

  // A wooden knock for a move, a drum when pieces are won, a fanfare at the end.
  useEffect(() => {
    if (!step) return;
    if (step.kind === "ganh" || step.kind === "chet") playSound("trong");
    else if (step.kind === "gameover") playSound("thang");
    else if (step.kind === "move") playSound("mo");
  }, [step]);

  const reset = (fresh = true) => {
    hints.reset();
    rewind(fresh);
    setTip(null);
    setSelected(null);
    setAnimation(null);
    setReviews(NO_REVIEWS);
  };

  const suggest = useCallback(() => {
    if (!canChoose) return;
    const move = chooseComputerMove(game, () => 0, "Khó");
    if (!move) return;
    clearError();
    setTip(move);
    setSelected(move.from);
  }, [canChoose, game, clearError]);
  useLiveBoard("co-ganh", mode, history, loaded, selected, busy, over, suggest);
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
  } else if (tip) {
    const flips = playMove(game, tip).steps.reduce((sum, s) => sum + s.flipped.length, 0);
    caption =
      "Tễu gợi ý đi tới ô viền xanh ở hàng " +
      (rowOf(tip.to) + 1) +
      ", cột " +
      (colOf(tip.to) + 1) +
      (flips ? " để đổi màu " + flips + " quân." : " để chuẩn bị nước tiếp theo.");
  } else if (selected !== null) {
    caption = "Đã chọn quân. Bây giờ chạm vào một điểm trống đang sáng để đi tới.";
  } else {
    caption = `Lượt của ${playerName(game.turn, mode)} (${COLOR_NAME[game.turn]}): chạm vào một quân của mình.`;
  }

  return (
    <main className="ganh-play mx-auto w-full max-w-7xl px-3 py-3 md:px-5 md:py-5">
      <Confetti burst={over && !busy ? 1 : 0} />
      <aside className="ganh-side" aria-label="Thông tin ván cờ">
        <BoardHeader
          title="Cờ gánh"
          id="co-ganh"
          mode={mode}
          speed={speed}
          setSpeed={setSpeed}
          confirmReset={hasMoves && !over}
          reset={() => reset()}
        >
          <HowToPlay />
        </BoardHeader>

        <div className="ganh-score">
          {" "}
          <div className="grid grid-cols-2 gap-2">
            {([0, 1] as const).map((player) => (
              <div
                key={player}
                className={
                  (player === 0 ? "border-primary " : "border-jade ") +
                  (turnPlayer === player && !over
                    ? "-translate-y-0.5 bg-card shadow-[0_4px_0_var(--ink)] "
                    : "bg-card/50 opacity-80 ") +
                  "hand-cut relative flex items-center justify-between gap-2 border-2 px-3 py-2 transition-transform "
                }
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold ">{playerName(player, mode)}</p>
                  <p className="text-xs text-muted-foreground md:text-sm">
                    {over ? "Kết thúc" : turnPlayer === player ? "Đến lượt" : "Chờ lượt"}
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
                    "brand-wordmark animate-pop-in shrink-0 text-3xl md:text-4xl"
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
            className="move-caption hand-cut mt-3 flex min-h-12 items-center gap-3 border-2 border-ink bg-accent px-4 py-2.5 text-base leading-snug font-semibold text-accent-foreground md:min-h-16"
          >
            <span key={animation?.index ?? caption} className="step-in">
              {hints.muted && !hints.visible && hints.error ? hints.error : caption}
            </span>
          </p>
          <TeuFeedback hints={hints} onExample={suggest} />
        </div>
        <div className="ganh-actions">
          {" "}
          {!over && (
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
          <Button
            variant="outline"
            className="mt-2 h-11 w-full border-jade bg-jade text-card hover:bg-jade/90 hover:text-card"
            onClick={() => window.dispatchEvent(new Event("teu:open-chat"))}
          >
            <Sparkles /> Hỏi Tễu về ván này
          </Button>
        </div>
        <div className="ganh-review">
          {" "}
          <div
            aria-live="polite"
            data-testid="verdict"
            className="hand-cut mt-2 flex min-h-16 items-center gap-3 border-2 border-ink bg-card px-3 py-2 "
          >
            {reviews.last ? (
              <div key={reviews.count} className="min-w-0 animate-rise">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold md:text-base">
                  <span>Nước của {playerName(reviews.last.player, mode)}</span>
                  <RatingBadge rating={reviews.last.rating} />
                </p>
                <p className="mt-1 text-sm leading-snug">{describeReview(reviews.last, mode)}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground md:text-base">
                Chọn một quân để xem đường đi. Chú Tễu sẽ nhận xét sau mỗi lượt.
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
        </div>
      </aside>
      <section className="ganh-board flex justify-center">
        <div
          role="group"
          aria-label="Bàn cờ gánh"
          className="wood-grain relative aspect-square w-full rounded-[2rem] border-[3px] border-ink shadow-[0_8px_0_var(--wood-deep)] md:rounded-[3rem]"
        >
          <BoardLines />
          {[0, 1, 2, 3, 4].map((n) => (
            <div
              key={n}
              aria-hidden="true"
              className="pointer-events-none text-xs font-bold text-ink/80 md:text-sm"
            >
              <span className="absolute top-0 -translate-x-1/2" style={{ left: 10 + 20 * n + "%" }}>
                {"ABCDE"[n]}
              </span>
              <span
                className="absolute left-0.5 md:left-1 -translate-y-1/2"
                style={{ top: 10 + 20 * n + "%" }}
              >
                {n + 1}
              </span>
            </div>
          ))}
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
                canChoose={canChoose}
                movable={movable}
                isTarget={target !== undefined}
                recommended={tip?.to === index}
                onPress={() => {
                  if (target) start(target);
                  else if (movable) {
                    clearError();
                    setTip(null);
                    setSelected(selected === index ? null : index);
                  } else if (canChoose) {
                    const point = targets[0]?.to ?? moves[0]?.from;
                    if (point === undefined) return;
                    const reason =
                      piece === null
                        ? selected === null
                          ? "Điểm trống."
                          : "Chưa nối tới đó."
                        : piece === game.turn
                          ? "Quân bị chặn."
                          : "Quân bên kia.";
                    hints.mistake(reason, "ABCDE"[colOf(point)] + String(rowOf(point) + 1));
                  }
                }}
              />
            );
          })}
        </div>
      </section>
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
  canChoose,
  movable,
  isTarget,
  recommended,
  onPress,
}: {
  index: number;
  piece: Piece;
  label: string;
  step: Step | null;
  stepKey: number;
  selected: boolean;
  canChoose: boolean;
  movable: boolean;
  isTarget: boolean;
  recommended: boolean;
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
      disabled={!canChoose}
      onClick={onPress}
      aria-label={recommended ? label + " · Tễu gợi ý" : label}
      aria-pressed={piece !== null ? selected : undefined}
      style={{ left: `${10 + 20 * colOf(index)}%`, top: `${10 + 20 * rowOf(index)}%` }}
      className={
        "absolute flex size-[14%] md:size-[15%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default " +
        (recommended ? "ring-4 ring-jade ring-offset-2 ring-offset-card " : "") +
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
