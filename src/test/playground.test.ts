import { describe, expect, it } from "vitest";
import * as ganh from "../lib/coganh";
import * as quan from "../lib/oanquan";
import { badges, parseJournal } from "../lib/play-journal";
import { drawGames, FOLK_GAMES, normalizeName, onlineGames } from "../lib/folk-games";
import { levels, readBoard, undoTurn, boardKey } from "../lib/practice";
import { guideReply } from "../lib/guest-chat.server";

describe("Board practice", () => {
  it.each(levels)("plays only legal moves on both boards at %s", (level) => {
    const a = quan.createGame(),
      b = ganh.createGame();
    expect(quan.legalMoves(a)).toContainEqual(quan.chooseComputerMove(a, () => 0, level));
    expect(ganh.legalMoves(b)).toContainEqual(ganh.chooseComputerMove(b, () => 0, level));
  });
  it("reconstructs a board and ignores forged scores", () => {
    const start = quan.createGame(),
      move = quan.legalMoves(start)[0]!;
    const save = readBoard(quan, JSON.stringify({ moves: [move], scores: [500, 0], level: "Khó" }));
    expect(save.game).toEqual(quan.playMove(start, move).next);
    expect(save.level).toEqual("Khó");
    expect(boardKey("co-ganh", "two")).not.toEqual(boardKey("co-ganh", "computer"));
  });
  it("starts fresh on an impossible move or corrupt JSON", () => {
    for (const raw of ['{"level":"Dễ","moves":[{"from":999,"to":-1}]}', "{", null])
      expect(readBoard(ganh, raw)).toEqual({ game: ganh.createGame(), moves: [], level: "Vừa" });
  });
  it("rewinds to the last human turn, including before a pending reply", () => {
    expect(undoTurn([1, 2], "two")).toEqual([1]);
    expect(undoTurn([1, 2, 3, 4], "computer")).toEqual([1, 2]);
    expect(undoTurn([1, 2, 3], "computer")).toEqual([1, 2]);
  });
});
describe("Festival", () => {
  it("does not repeat the last winner or add games outside the current filters", () => {
    const ids = onlineGames.map((g) => g.id);
    const { games, index } = drawGames(onlineGames, ids[0], () => 0);
    expect(games[index]!.id).not.toEqual(ids[0]);
    expect(new Set(games.map((g) => g.id)).size).toBe(6);
    expect(games.every((g) => ids.includes(g.id))).toBe(true);
    expect(drawGames(FOLK_GAMES, undefined, () => 0.999).games).toHaveLength(6);
  });
  it("ignores duplicates, unknown games and broken counters", () => {
    const state = parseJournal(
      JSON.stringify({
        favorites: ["co-ganh", "co-ganh", "no"],
        recent: ["o-an-quan", 123],
        correct: -2,
      }),
    );
    expect(state).toEqual({
      favorites: ["co-ganh"],
      recent: ["o-an-quan"],
      correct: 0,
      finished: [],
    });
    expect(badges(state).filter((b) => b.count >= b.goal)).toHaveLength(1);
    expect(parseJournal("{")).toEqual(parseJournal(null));
  });
  it("accepts names typed without accents", () =>
    expect(normalizeName("  NhẢy   DÂy / Đá cầu ")).toBe("nhay day da cau"));
});
describe("Guest guide", () => {
  const ask = (message: string) => guideReply({ guest: true, history: [], message });
  it("finds games for a class and respects time and equipment", () => {
    const answer = ask("20 bạn trong lớp, 15 phút, không cần dụng cụ thì chơi gì?");
    expect(answer).toContain("Chim bay cò bay");
    for (const game of FOLK_GAMES.filter((g) => answer.includes(g.name + " · "))) {
      expect(game.places).toContain("trong-nha");
      expect(game.gear).toEqual("khong");
      expect(game.minMinutes).toBeLessThanOrEqual(15);
      expect(game.minPlayers).toBeLessThanOrEqual(20);
      expect(game.maxPlayers).toBeGreaterThanOrEqual(20);
    }
    expect(ask("300 người chơi gì trong 1 phút")).toContain("chưa tìm thấy");
  });
  it("explains both hand games", () => {
    expect(ask("oan tu ti")).toContain("Búa thắng kéo");
    expect(ask("Tập tầm vông")).toContain("viên sỏi");
  });
});
