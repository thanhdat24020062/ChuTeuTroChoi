import { describe, expect, it } from "vitest";

import {
  countPieces,
  createGame,
  legalMoves,
  neighborsOf,
  playMove,
  type Board,
  type GameState,
  type Player,
} from "@/lib/coganh";

function stateWith(pieces: Record<number, Player>, turn: Player = 0): GameState {
  const board: Board = Array.from({ length: 25 }, () => null);
  for (const [index, player] of Object.entries(pieces)) board[Number(index)] = player;
  return { board, turn, result: null };
}

describe("Cờ gánh rules", () => {
  it("starts with 8 pieces on each side and an empty centre", () => {
    const game = createGame();
    expect(countPieces(game.board, 0)).toBe(8);
    expect(countPieces(game.board, 1)).toBe(8);
    expect(game.board[12]).toBeNull();
  });

  it("lets pieces move diagonally only from points that have diagonal lines", () => {
    expect(neighborsOf(1).sort((a, b) => a - b)).toEqual([0, 2, 6]);
    expect(neighborsOf(6).sort((a, b) => a - b)).toEqual([0, 1, 2, 5, 7, 10, 11, 12]);
  });

  it("gánh: moving between two enemy pieces turns both into your pieces", () => {
    const state = stateWith({ 17: 0, 11: 1, 13: 1, 0: 1 });
    const { next, steps } = playMove(state, { from: 17, to: 12 });
    expect(next.board[11]).toBe(0);
    expect(next.board[13]).toBe(0);
    expect(steps.some((step) => step.kind === "ganh" && step.flipped.length === 2)).toBe(true);
    expect(next.turn).toBe(1);
    expect(next.result).toBeNull();
  });

  it("chẹt: an enemy piece caught between two of your pieces turns into yours", () => {
    const state = stateWith({ 10: 0, 17: 0, 11: 1, 0: 1 });
    const { next, steps } = playMove(state, { from: 17, to: 12 });
    expect(next.board[11]).toBe(0);
    expect(steps.some((step) => step.kind === "chet")).toBe(true);
  });

  it("a move that neither carries nor pinches changes no piece", () => {
    const { next, steps } = playMove(createGame(), { from: 22, to: 17 });
    expect(steps.at(-1)?.kind).toBe("quiet");
    expect(countPieces(next.board, 0)).toBe(8);
    expect(countPieces(next.board, 1)).toBe(8);
  });

  it("wins when every enemy piece has changed sides", () => {
    const state = stateWith({ 10: 0, 17: 0, 11: 1 });
    const { next, steps } = playMove(state, { from: 17, to: 12 });
    expect(next.result).toEqual({ winner: 0, reason: "captured" });
    expect(steps.at(-1)?.kind).toBe("gameover");
    expect(legalMoves(next)).toEqual([]);
  });

  it("wins when the opponent has no move left", () => {
    const state = stateWith({ 0: 1, 1: 0, 5: 0, 11: 0 });
    const { next } = playMove(state, { from: 11, to: 6 });
    expect(next.board[0]).toBe(1);
    expect(next.result).toEqual({ winner: 0, reason: "blocked" });
  });

  it("rejects moving onto an occupied point or along a line that does not exist", () => {
    expect(() => playMove(createGame(), { from: 20, to: 15 })).toThrow();
    expect(() => playMove(stateWith({ 1: 0, 24: 1 }), { from: 1, to: 7 })).toThrow();
  });
});

describe("Chú Tễu's move review", () => {
  it("has exactly the six levels, strongest first", async () => {
    const { MOVE_RATINGS } = await import("@/lib/coganh");
    expect(MOVE_RATINGS).toEqual(["genius", "great", "best", "good", "miss", "blunder"]);
  });

  it("praises the one move that carries two enemy pieces", async () => {
    const { reviewMove } = await import("@/lib/coganh");
    const state = stateWith({ 17: 0, 22: 0, 11: 1, 13: 1, 0: 1 });
    const review = reviewMove(state, { from: 17, to: 12 });
    expect(["genius", "great"]).toContain(review.rating);
    expect(review.flips).toBe(2);
  });

  it("calls it a miss when a catch was there and the move ignored it", async () => {
    const { reviewMove } = await import("@/lib/coganh");
    const state = stateWith({ 17: 0, 22: 0, 11: 1, 13: 1, 0: 1 });
    const review = reviewMove(state, { from: 22, to: 21 });
    expect(review.rating).toBe("miss");
    expect(review.bestFlips).toBe(2);
  });

  it("calls it a blunder when the move lets the opponent carry your pieces", async () => {
    const { reviewMove } = await import("@/lib/coganh");
    // Orange steps to 13, so blue can walk from 7 into 12, between 11 and 13.
    const state = stateWith({ 11: 0, 14: 0, 24: 0, 7: 1, 0: 1 });
    expect(reviewMove(state, { from: 14, to: 13 }).rating).toBe("blunder");
  });

  it("rates a forced move as best and an ordinary opening move as fine", async () => {
    const { reviewMove } = await import("@/lib/coganh");
    const forced = stateWith({ 0: 0, 5: 1, 6: 1, 12: 1, 24: 1 });
    expect(reviewMove(forced, { from: 0, to: 1 }).rating).toBe("best");
    expect(["best", "good"]).toContain(reviewMove(createGame(), { from: 22, to: 18 }).rating);
    // 22 -> 17 lets blue step from 10 into 16, between 15 and 17.
    expect(reviewMove(createGame(), { from: 22, to: 17 }).rating).toBe("blunder");
  });
});
