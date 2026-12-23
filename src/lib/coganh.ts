// Cờ gánh rules. The board is 5 x 5 points, index = row * 5 + col.
// Every point connects to its orthogonal neighbours; points where (row + col) is even
// also connect diagonally. Captured pieces are not removed: they change sides.

export type Player = 0 | 1;
export type Piece = Player | null;
export type Board = Piece[];

export type GameResult = { winner: Player; reason: "captured" | "blocked" };

export type GameState = {
  board: Board;
  turn: Player;
  result: GameResult | null;
};

export type Move = { from: number; to: number };

export type StepKind = "pick" | "move" | "ganh" | "chet" | "quiet" | "gameover";

export type Step = {
  kind: StepKind;
  player: Player;
  from: number;
  to: number;
  /** Points whose piece changed sides in this step. */
  flipped: number[];
  board: Board;
};

export const SIZE = 5;
export const POINT_COUNT = SIZE * SIZE;

const ORTHOGONAL = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;
const DIAGONAL = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;
const DIRECTIONS = [...ORTHOGONAL, ...DIAGONAL] as const;
/** One direction per line through a point; the opposite direction is its negation. */
const AXES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
] as const;

export function rowOf(index: number): number {
  return Math.floor(index / SIZE);
}

export function colOf(index: number): number {
  return index % SIZE;
}

export function hasDiagonals(index: number): boolean {
  return (rowOf(index) + colOf(index)) % 2 === 0;
}

export function pieceAt(board: Board, index: number): Piece {
  return board[index] ?? null;
}

export function opponentOf(player: Player): Player {
  return player === 0 ? 1 : 0;
}

/** The point one step from `index` along a board line, or null when no line leads there. */
function stepFrom(index: number, dr: number, dc: number): number | null {
  if (dr !== 0 && dc !== 0 && !hasDiagonals(index)) return null;
  const row = rowOf(index) + dr;
  const col = colOf(index) + dc;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return null;
  return row * SIZE + col;
}

export function neighborsOf(index: number): number[] {
  const result: number[] = [];
  for (const [dr, dc] of DIRECTIONS) {
    const next = stepFrom(index, dr, dc);
    if (next !== null) result.push(next);
  }
  return result;
}

export function countPieces(board: Board, player: Player): number {
  return board.reduce<number>((sum, piece) => sum + (piece === player ? 1 : 0), 0);
}

export function createGame(): GameState {
  const board: Board = Array.from({ length: POINT_COUNT }, () => null);
  // Player 1 starts at the top, player 0 at the bottom; each side has 8 pieces.
  for (const index of [0, 1, 2, 3, 4, 5, 9, 10]) board[index] = 1;
  for (const index of [14, 15, 19, 20, 21, 22, 23, 24]) board[index] = 0;
  return { board, turn: 0, result: null };
}

function movesOf(board: Board, player: Player): Move[] {
  const moves: Move[] = [];
  for (let from = 0; from < POINT_COUNT; from += 1) {
    if (pieceAt(board, from) !== player) continue;
    for (const to of neighborsOf(from)) {
      if (pieceAt(board, to) === null) moves.push({ from, to });
    }
  }
  return moves;
}

export function legalMoves(state: GameState): Move[] {
  return state.result ? [] : movesOf(state.board, state.turn);
}

export function playMove(state: GameState, move: Move): { steps: Step[]; next: GameState } {
  const player = state.turn;
  const enemy = opponentOf(player);
  const board = [...state.board];

  if (
    state.result ||
    pieceAt(board, move.from) !== player ||
    pieceAt(board, move.to) !== null ||
    !neighborsOf(move.from).includes(move.to)
  ) {
    throw new Error("Illegal move");
  }

  const steps: Step[] = [];
  const push = (kind: StepKind, flipped: number[] = []) => {
    steps.push({ kind, player, from: move.from, to: move.to, flipped, board: [...board] });
  };

  push("pick");
  board[move.from] = null;
  board[move.to] = player;
  push("move");

  // Gánh: the moved piece stands between two enemy pieces on one line; both change sides.
  const carried: number[] = [];
  for (const [dr, dc] of AXES) {
    const a = stepFrom(move.to, dr, dc);
    const b = stepFrom(move.to, -dr, -dc);
    if (a !== null && b !== null && pieceAt(board, a) === enemy && pieceAt(board, b) === enemy) {
      carried.push(a, b);
    }
  }
  if (carried.length > 0) {
    for (const index of carried) board[index] = player;
    push("ganh", carried);
  }

  // Chẹt: an enemy piece next to the moved piece, with a friendly piece right behind it
  // on the same line, is pinched and changes sides.
  const pinched: number[] = [];
  for (const [dr, dc] of DIRECTIONS) {
    const middle = stepFrom(move.to, dr, dc);
    if (middle === null || pieceAt(board, middle) !== enemy) continue;
    const far = stepFrom(middle, dr, dc);
    if (far !== null && pieceAt(board, far) === player) pinched.push(middle);
  }
  if (pinched.length > 0) {
    for (const index of pinched) board[index] = player;
    push("chet", pinched);
  }

  if (carried.length === 0 && pinched.length === 0) {
    push("quiet");
  }

  let result: GameResult | null = null;
  if (countPieces(board, enemy) === 0) {
    result = { winner: player, reason: "captured" };
  } else if (movesOf(board, enemy).length === 0) {
    result = { winner: player, reason: "blocked" };
  }
  if (result) push("gameover");

  return { steps, next: { board, turn: enemy, result } };
}

/**
 * The computer looks one reply ahead: it prefers the move that leaves it with the most
 * pieces after the opponent's best answer. Ties are broken at random.
 */
export function chooseComputerMove(
  state: GameState,
  random: () => number = Math.random,
  level: import("./practice").Level = "Vừa",
): Move | null {
  const me = state.turn;
  const moves = legalMoves(state);
  if (level === "Dễ") return moves[Math.floor(random() * moves.length)] ?? null;
  let best: Move[] = [];
  let bestValue = -Infinity;
  for (const move of moves) {
    const { next } = playMove(state, move);
    let value: number;
    if (level === "Khó") {
      value = -search(next, REVIEW_DEPTH, -Infinity, Infinity);
    } else if (next.result) {
      value = 1000;
    } else {
      value = Infinity;
      for (const reply of legalMoves(next)) {
        const after = playMove(next, reply).next;
        const mine = after.result ? -1000 : countPieces(after.board, me);
        if (mine < value) value = mine;
      }
    }
    if (value > bestValue) {
      bestValue = value;
      best = [move];
    } else if (value === bestValue) {
      best.push(move);
    }
  }
  return best[Math.floor(random() * best.length)] ?? null;
}

// ---------------------------------------------------------------------------
// Move review: after every move chú Tễu grades it on a six-level scale.

export type MoveRating = "genius" | "great" | "best" | "good" | "miss" | "blunder";

/** From strongest to weakest. */
export const MOVE_RATINGS: readonly MoveRating[] = [
  "genius",
  "great",
  "best",
  "good",
  "miss",
  "blunder",
];

export type MoveReview = {
  rating: MoveRating;
  player: Player;
  /** Pieces the played move turned over at once. */
  flips: number;
  /** Pieces the strongest move would have turned over at once. */
  bestFlips: number;
};

const WIN = 1000;
/** Plies looked ahead after the reviewed move: reply, answer, reply. */
const REVIEW_DEPTH = 3;

/** Piece lead of `player`. Turning one piece over changes it by 2. */
function standing(board: Board, player: Player): number {
  return countPieces(board, player) - countPieces(board, opponentOf(player));
}

/** Value of the position for the side to move, looking `depth` plies ahead. */
function search(state: GameState, depth: number, alpha: number, beta: number): number {
  if (state.result) return -WIN;
  if (depth === 0) return standing(state.board, state.turn);
  const moves = legalMoves(state);
  if (moves.length === 0) return -WIN;
  let best = -Infinity;
  for (const move of moves) {
    const value = -search(playMove(state, move).next, depth - 1, -beta, -Math.max(alpha, best));
    if (value > best) best = value;
    if (best >= beta) break;
  }
  return best;
}

export function evaluateMoves(state: GameState) {
  return legalMoves(state).map((option) => {
    const { next, steps } = playMove(state, option);
    return {
      move: option,
      flips: steps.reduce((sum, step) => sum + step.flipped.length, 0),
      value: -search(next, REVIEW_DEPTH, -Infinity, Infinity),
    };
  });
}

/**
 * Grades `move`, played from `state`, against every other legal move.
 * - best: no move is stronger. great: it is also clearly the only one that strong.
 *   genius: clearly the only one, and it passed up a bigger immediate catch to get there.
 * - good: at most one piece worse than the strongest move.
 * - miss: a clearly stronger move existed, but the mover is not left behind where they stood.
 * - blunder: a clearly stronger move existed and the mover ends up worse off (or lost).
 */
export function reviewMove(state: GameState, move: Move): MoveReview {
  const player = state.turn;
  const before = standing(state.board, player);
  const options = evaluateMoves(state);
  const played = options.find(
    (option) => option.move.from === move.from && option.move.to === move.to,
  );
  if (!played) throw new Error("Illegal move");

  let best = played;
  let rivalValue = -Infinity;
  let mostFlips = 0;
  for (const option of options) {
    if (option.value > best.value) best = option;
    if (option !== played && option.value > rivalValue) rivalValue = option.value;
    if (option.flips > mostFlips) mostFlips = option.flips;
  }

  const loss = best.value - played.value;
  let rating: MoveRating;
  if (loss <= 0) {
    const clearlyAlone = options.length > 1 && played.value - rivalValue >= 2;
    if (!clearlyAlone) rating = "best";
    else rating = played.flips < mostFlips ? "genius" : "great";
  } else if (loss <= 2) {
    rating = "good";
  } else {
    rating = played.value >= before ? "miss" : "blunder";
  }

  return { rating, player, flips: played.flips, bestFlips: best.flips };
}
