import type { BoardMode } from "./folk-games";

export const levels = ["Dễ", "Vừa", "Khó"] as const;
export type Level = (typeof levels)[number];
export type BoardId = "o-an-quan" | "co-ganh";
export type Rules<S, M> = {
  createGame: () => S;
  legalMoves: (game: S) => M[];
  playMove: (game: S, move: M) => { next: S };
};
export const boardKey = (id: BoardId, mode: BoardMode) => "teu-board-v1-" + id + "-" + mode;

// Store only moves. Replaying against legal choices prevents damaged storage from creating an invalid board.
export function replay<S, M extends object>(rules: Rules<S, M>, moves: M[]) {
  let game = rules.createGame();
  for (const entry of moves) {
    const move = rules
      .legalMoves(game)
      .find((m) => entry && Object.keys(m).every((k) => entry[k as keyof M] === m[k as keyof M]));
    if (!move) throw new Error("Invalid move in saved game");
    game = rules.playMove(game, move).next;
  }
  return game;
}
export function readBoard<S, M extends object>(
  rules: Rules<S, M>,
  raw: string | null,
): { game: S; moves: M[]; level: Level; match?: { matchId: string; lastTurn: number } } {
  if (raw) {
    try {
      const data = JSON.parse(raw);
      if (Array.isArray(data.moves) && data.moves.length <= 5000 && levels.includes(data.level)) {
        const saved = data.match;
        const valid =
          typeof saved?.matchId === "string" &&
          /^[0-9a-f-]{36}$/i.test(saved.matchId) &&
          Number.isSafeInteger(saved.lastTurn) &&
          saved.lastTurn >= data.moves.length &&
          saved.lastTurn <= 5000;
        return {
          game: replay(rules, data.moves as M[]),
          moves: data.moves,
          level: data.level,
          ...(valid ? { match: saved } : {}),
        };
      }
    } catch {
      /* Ignore broken or incompatible snapshots. */
    }
  }
  return { game: rules.createGame(), moves: [], level: "Vừa" };
}

export function undoTurn<M>(moves: M[], mode: BoardMode) {
  // The computer always plays second. Rewind back to the human's turn.
  return moves.slice(0, mode === "computer" && moves.length % 2 === 0 ? -2 : -1);
}
