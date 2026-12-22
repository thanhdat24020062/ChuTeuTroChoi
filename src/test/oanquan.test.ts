import { describe, expect, it } from "vitest";

import {
  boardPoints,
  createGame,
  legalMoves,
  playMove,
  type Cell,
  type GameState,
} from "@/lib/oanquan";

function emptyBoard(): Cell[] {
  return Array.from({ length: 12 }, () => ({ dan: 0, quan: 0 }));
}

function cell(state: { board: Cell[] }, index: number): Cell {
  const found = state.board[index];
  if (!found) throw new Error("missing cell");
  return found;
}

describe("Ô ăn quan rules", () => {
  it("starts with 5 dân in each of the 10 small cells and one quan at each end", () => {
    const game = createGame();
    expect(boardPoints(game.board)).toBe(70);
    expect(cell(game, 0)).toEqual({ dan: 0, quan: 1 });
    expect(cell(game, 3)).toEqual({ dan: 5, quan: 0 });
  });

  it("keeps sowing from the next cell, then captures the cell after an empty one", () => {
    const { next, steps } = playMove(createGame(), { cell: 1, dir: 1 });
    // 5 pieces go to cells 2-6, cell 7 is picked up and sown to 8-11 and 0,
    // cell 1 is empty, so the 6 pieces in cell 2 are captured.
    expect(next.scores).toEqual([6, 0]);
    expect(cell(next, 2).dan).toBe(0);
    expect(next.turn).toBe(1);
    expect(steps.some((step) => step.kind === "capture" && step.amount === 6)).toBe(true);
    expect(boardPoints(next.board) + next.scores[0] + next.scores[1]).toBe(70);
  });

  it("does not let a young quan (fewer than 5 dân beside it) be captured", () => {
    const { next, steps } = playMove(createGame(), { cell: 5, dir: 1 });
    expect(next.scores).toEqual([0, 0]);
    expect(cell(next, 6).quan).toBe(1);
    expect(steps.at(-1)?.kind).toBe("stop-quan-non");
  });

  it("ends the turn when the next cell is a quan cell that still has pieces", () => {
    const board = emptyBoard();
    cell({ board }, 0).quan = 1;
    cell({ board }, 6).quan = 1;
    cell({ board }, 4).dan = 1;
    cell({ board }, 8).dan = 3;
    const state: GameState = { board, scores: [0, 0], turn: 0, over: false };
    const { next, steps } = playMove(state, { cell: 4, dir: 1 });
    expect(steps.some((step) => step.kind === "stop-quan")).toBe(true);
    expect(next.scores[0]).toBe(0);
    expect(cell(next, 5).dan).toBe(1);
  });

  it("ends the game when both quan are captured and gives each side its remaining dân", () => {
    const board = emptyBoard();
    cell({ board }, 6).quan = 1;
    cell({ board }, 6).dan = 5;
    cell({ board }, 4).dan = 1;
    cell({ board }, 2).dan = 2;
    cell({ board }, 9).dan = 4;
    const state: GameState = { board, scores: [3, 12], turn: 0, over: false };
    // 4 -> 5, then 6 has pieces: stop. Use cell 3 path instead: sow 1 into 5? Set up directly:
    cell({ board }, 4).dan = 0;
    cell({ board }, 3).dan = 1;
    const { next } = playMove(state, { cell: 3, dir: 1 });
    // piece lands on 4, cell 5 is empty, cell 6 holds quan + 5 dân = 15 points.
    expect(next.over).toBe(true);
    expect(next.scores).toEqual([3 + 15 + 2 + 1, 12 + 4]);
    expect(legalMoves(next)).toEqual([]);
  });

  it("makes a player with no pieces pay 5 points to put one piece in each of their cells", () => {
    const board = emptyBoard();
    cell({ board }, 0).quan = 1;
    cell({ board }, 6).quan = 1;
    cell({ board }, 2).dan = 1;
    const state: GameState = { board, scores: [20, 30], turn: 0, over: false };
    const { next, steps } = playMove(state, { cell: 2, dir: 1 });
    expect(steps.at(-1)?.kind).toBe("refill");
    expect(next.scores[1]).toBe(25);
    expect([7, 8, 9, 10, 11].map((index) => cell(next, index).dan)).toEqual([1, 1, 1, 1, 1]);
  });
});
