// Ô ăn quan rules. The board is a ring of 12 cells:
//   0 and 6 are the two "quan" cells, 1-5 belong to player 0, 7-11 to player 1.
// Sowing moves along the ring by +1 or -1.

export type Player = 0 | 1;
export type Dir = 1 | -1;
export type Cell = { dan: number; quan: number };
export type Scores = [number, number];

export type GameState = {
  board: Cell[];
  scores: Scores;
  turn: Player;
  over: boolean;
};

export type StepKind =
  | "pickup"
  | "drop"
  | "capture"
  | "stop-quan"
  | "stop-quan-non"
  | "stop-empty"
  | "stop-captured"
  | "refill"
  | "gameover";

export type Step = {
  kind: StepKind;
  player: Player;
  cell: number | null;
  amount: number;
  hand: number;
  board: Cell[];
  scores: Scores;
};

export type Move = { cell: number; dir: Dir };

export const CELL_COUNT = 12;
export const QUAN_VALUE = 10;
/** A quan cell holding the quan and fewer than this many dân is "quan non" and cannot be captured. */
export const QUAN_NON_MIN = 5;
export const REFILL_COST = 5;

export function isQuanCell(index: number): boolean {
  return index === 0 || index === 6;
}

export function cellsOf(player: Player): number[] {
  return player === 0 ? [1, 2, 3, 4, 5] : [7, 8, 9, 10, 11];
}

export function ownerOf(index: number): Player | null {
  if (isQuanCell(index)) return null;
  return index < 6 ? 0 : 1;
}

function wrap(index: number): number {
  return ((index % CELL_COUNT) + CELL_COUNT) % CELL_COUNT;
}

function cellAt(board: Cell[], index: number): Cell {
  const cell = board[index];
  if (!cell) throw new Error(`No cell ${index}`);
  return cell;
}

function cloneBoard(board: Cell[]): Cell[] {
  return board.map((cell) => ({ dan: cell.dan, quan: cell.quan }));
}

export function cellPoints(cell: Cell): number {
  return cell.dan + cell.quan * QUAN_VALUE;
}

export function boardPoints(board: Cell[]): number {
  return board.reduce((sum, cell) => sum + cellPoints(cell), 0);
}

export function createGame(): GameState {
  const board: Cell[] = [];
  for (let index = 0; index < CELL_COUNT; index += 1) {
    board.push(isQuanCell(index) ? { dan: 0, quan: 1 } : { dan: 5, quan: 0 });
  }
  return { board, scores: [0, 0], turn: 0, over: false };
}

export function legalMoves(state: GameState): Move[] {
  if (state.over) return [];
  const moves: Move[] = [];
  for (const cell of cellsOf(state.turn)) {
    if (cellAt(state.board, cell).dan > 0) {
      moves.push({ cell, dir: 1 }, { cell, dir: -1 });
    }
  }
  return moves;
}

export function playMove(state: GameState, move: Move): { steps: Step[]; next: GameState } {
  const player = state.turn;
  const board = cloneBoard(state.board);
  const scores: Scores = [state.scores[0], state.scores[1]];
  const steps: Step[] = [];

  if (state.over || ownerOf(move.cell) !== player || cellAt(board, move.cell).dan === 0) {
    throw new Error("Illegal move");
  }

  let hand = 0;
  const push = (kind: StepKind, cell: number | null, amount: number, who: Player = player) => {
    steps.push({
      kind,
      player: who,
      cell,
      amount,
      hand,
      board: cloneBoard(board),
      scores: [scores[0], scores[1]],
    });
  };

  let pos = move.cell;
  hand = cellAt(board, pos).dan;
  cellAt(board, pos).dan = 0;
  push("pickup", pos, hand);

  for (let guard = 0; guard < 2000; guard += 1) {
    while (hand > 0) {
      pos = wrap(pos + move.dir);
      cellAt(board, pos).dan += 1;
      hand -= 1;
      push("drop", pos, 1);
    }

    const nextIndex = wrap(pos + move.dir);
    const nextCell = cellAt(board, nextIndex);

    if (isQuanCell(nextIndex) && cellPoints(nextCell) > 0) {
      push("stop-quan", nextIndex, 0);
      break;
    }

    if (nextCell.dan > 0) {
      hand = nextCell.dan;
      nextCell.dan = 0;
      pos = nextIndex;
      push("pickup", pos, hand);
      continue;
    }

    // The next cell is empty: capture the cell after it, and keep capturing while the
    // pattern "empty cell, then a cell with pieces" repeats.
    let emptyIndex = nextIndex;
    let captured = false;
    let blockedByQuanNon = false;
    while (cellPoints(cellAt(board, emptyIndex)) === 0) {
      const targetIndex = wrap(emptyIndex + move.dir);
      const target = cellAt(board, targetIndex);
      const gained = cellPoints(target);
      if (gained === 0) break;
      if (target.quan > 0 && target.dan < QUAN_NON_MIN) {
        blockedByQuanNon = true;
        push("stop-quan-non", targetIndex, 0);
        break;
      }
      target.dan = 0;
      target.quan = 0;
      scores[player] += gained;
      captured = true;
      push("capture", targetIndex, gained);
      emptyIndex = wrap(targetIndex + move.dir);
    }
    if (!blockedByQuanNon) {
      push(captured ? "stop-captured" : "stop-empty", captured ? null : nextIndex, 0);
    }
    break;
  }

  const bothQuanGone = cellAt(board, 0).quan === 0 && cellAt(board, 6).quan === 0;
  const nextPlayer: Player = player === 0 ? 1 : 0;

  if (bothQuanGone) {
    for (const who of [0, 1] as const) {
      for (const index of cellsOf(who)) {
        scores[who] += cellAt(board, index).dan;
        cellAt(board, index).dan = 0;
      }
    }
    push("gameover", null, 0);
    return { steps, next: { board, scores, turn: nextPlayer, over: true } };
  }

  if (cellsOf(nextPlayer).every((index) => cellAt(board, index).dan === 0)) {
    scores[nextPlayer] -= REFILL_COST;
    for (const index of cellsOf(nextPlayer)) {
      cellAt(board, index).dan = 1;
    }
    push("refill", null, REFILL_COST, nextPlayer);
  }

  return { steps, next: { board, scores, turn: nextPlayer, over: false } };
}

/** Worst reply minimizes the original player's lead, including refill costs and final settlements. */
export function evaluateMoves(state: GameState) {
  const me = state.turn;
  const them = me === 0 ? 1 : 0;
  const lead = (s: GameState) => s.scores[me] - s.scores[them];
  return legalMoves(state).map((move) => {
    const { next, steps } = playMove(state, move);
    const replies = legalMoves(next)
      .map((reply) => {
        const after = playMove(next, reply).next;
        return { move: reply, value: lead(after), gain: after.scores[them] - next.scores[them] };
      })
      .sort((a, b) => a.value - b.value || b.gain - a.gain);
    return {
      move,
      value: replies[0]?.value ?? lead(next),
      gain: next.scores[me] - state.scores[me],
      captured: steps.filter((s) => s.kind === "capture").reduce((n, s) => n + s.amount, 0),
      reply: replies[0],
      maxReply: Math.max(0, ...replies.map((r) => r.gain)),
    };
  });
}

/** Random, highest immediate gain, or a one-reply lookahead. */
export function chooseComputerMove(
  state: GameState,
  random: () => number = Math.random,
  level: import("./practice").Level = "Vừa",
): Move | null {
  const moves = legalMoves(state);
  if (level === "Dễ") return moves[Math.floor(random() * moves.length)] ?? null;
  const options =
    level === "Khó"
      ? evaluateMoves(state)
      : moves.map((move) => {
          const gain = playMove(state, move).next.scores[state.turn] - state.scores[state.turn];
          return { move, value: gain, gain };
        });
  const top = Math.max(...options.map((o) => o.value));
  const tied = options.filter((o) => o.value === top);
  // If the worst-case lead is the same, take the larger immediate score.
  const gain = Math.max(...tied.map((o) => o.gain));
  const best = tied.filter((o) => o.gain === gain).map((o) => o.move);
  return best[Math.floor(random() * best.length)] ?? null;
}
