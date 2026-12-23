import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useBoardSession } from "../hooks/use-board-session";
import { createMatch, onConfirmedPlay, type ConfirmedPlay } from "../lib/play-journal";
import { onlineGames, nextGames, FOLK_GAMES } from "../lib/folk-games";
import * as quan from "../lib/oanquan";
import { boardKey } from "../lib/practice";

it("opens all seven planned games and preserves the existing routes", () => {
  expect(nextGames.map((g) => g.id)).toEqual([
    "o-an-quan",
    "cau-do",
    "co-ganh",
    "ban-bi",
    "nhay-lo-co",
    "rong-ran-len-may",
    "danh-quay",
  ]);
  expect(nextGames.every((g) => FOLK_GAMES.includes(g))).toBe(true);
  expect(nextGames.filter((g) => g.playPath)).toHaveLength(7);
  expect(onlineGames.map((g) => g.playPath).sort()).toEqual([
    "/ban-bi",
    "/cau-do",
    "/co-ganh",
    "/danh-quay",
    "/nem-con",
    "/nhay-lo-co",
    "/o-an-quan",
    "/oan-tu-ti",
    "/rong-ran-len-may",
    "/tap-tam-vong",
  ]);
});

it("emits once across StrictMode renders, finish, restore and undo", () => {
  const key = boardKey("o-an-quan", "two");
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  const log: ConfirmedPlay[] = [];
  const stop = onConfirmedPlay((e) => log.push(e));
  const open = () =>
    renderHook(() => useBoardSession("o-an-quan", "two", quan), { wrapper: StrictMode });
  const move = { cell: 2, dir: 1 } as const;
  const next = quan.playMove(quan.createGame(), move).next;
  const result = { points: 6, scores: next.scores, over: false };
  try {
    const first = open();
    act(() => first.result.current.remember(move, 0, result));
    first.rerender();
    act(() => first.result.current.finish(next, false));
    first.rerender();
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({
      gameId: "o-an-quan",
      turn: 1,
      side: 0,
      mode: "two",
      type: "move",
      result,
    });
    expect(storage.has(key)).toBe(true);
    first.unmount();
    const restored = open();
    expect(restored.result.current.game).toEqual(next);
    act(() => restored.result.current.rewind());
    act(() => restored.result.current.remember(move, 0, result));
    expect(log).toHaveLength(1);
    act(() => restored.result.current.rewind(true));
    act(() => restored.result.current.remember(move, 0, result));
    expect(log).toHaveLength(2);
    expect(log[0]!.matchId).not.toBe(log[1]!.matchId);
    expect(log[0]!.eventId).not.toBe(log[1]!.eventId);
    restored.unmount();
  } finally {
    stop();
    vi.unstubAllGlobals();
  }
});
it("rejects wrong answers, practice, locked games and duplicate turns", () => {
  const receive = vi.fn();
  const stop = onConfirmedPlay(receive);
  const good = { points: 1, scores: [1, 0] as [number, number], over: false };
  const game = createMatch("cau-do", "computer");
  try {
    game.confirm(1, 0, "answer", { ...good, points: 0 });
    createMatch("cau-do", "solo").confirm(1, 0, "answer", good);
    createMatch("keo-co", "two").confirm(1, 0, "round", good);
    expect(receive).not.toHaveBeenCalled();
    game.confirm(3, 0, "answer", good);
    game.confirm(3, 0, "answer", good);
    expect(receive).toHaveBeenCalledTimes(1);
    game.confirm(4, 1, "answer", { ...good, scores: [1, 1] });
    expect(receive.mock.calls[1]![0].matchId).toBe(receive.mock.calls[0]![0].matchId);
  } finally {
    stop();
  }
});
