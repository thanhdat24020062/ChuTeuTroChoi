import { statSync } from "node:fs";
import { expect, it } from "vitest";
import { FOLK_GAMES, isYardGame, onlineGames, asOutdoor } from "@/lib/folk-games";
import { outdoorGuides } from "@/lib/outdoor-guides";
import {
  aimAt,
  marbles,
  shoot,
  hoop,
  toss,
  shotByTeu,
  hopStep,
  hopTiles,
  dodge,
  spinScore,
  tally,
} from "@/lib/yard-games";

it("provides a recording for every guide and keeps both versions of each yard game", () => {
  const tracks = new Set<string>();
  for (const game of FOLK_GAMES) {
    tracks.add(game.id);
    if (isYardGame(game.id)) {
      expect(outdoorGuides[game.id]).toHaveLength(4);
      expect(asOutdoor(game).playPath).toBeUndefined();
      expect(game.playPath).toBe("/" + game.id);
      tracks.add("san-" + game.id);
    }
  }
  expect(tracks.size).toBe(34);
  for (const track of tracks)
    expect(statSync("public/huong-dan/" + track + ".mp3").size).toBeGreaterThan(10000);
  expect(onlineGames).toHaveLength(10);
});
it("detects marble contact even on strong shots and rejects shots that fall short", () => {
  for (let i = 0; i < 3; i++)
    for (const target of marbles(i)) {
      const a = aimAt(target);
      expect(shoot(i, a, 100).score).toBe(target.score);
      expect(shoot(i, a, 10).score).toBe(0);
    }
  expect(shoot(0, 65, 100).score).toBe(0);
});
it("allows hits, rim shots and misses with the same wind for either side", () => {
  for (let i = 0; i < 3; i++) {
    const { power, angle } = shotByTeu(false, i, () => 0.5);
    expect(toss(i, angle, power).score).toBe(3);
    expect(new Set(Array.from({ length: 91 }, (_, k) => toss(i, angle, k + 10).score))).toEqual(
      new Set([0, 1, 3]),
    );
    expect(hoop(i).x).toBeGreaterThan(400);
  }
});
it("scores balance, evasion and correct steps, skipping the beanbag each round", () => {
  expect(spinScore(80, 50)).toBe(10);
  expect(spinScore(80, 100)).toBe(0);
  expect(dodge(1, -1)).toBe(1);
  expect(dodge(1, 1)).toBe(0);
  for (let i = 0; i < 3; i++) {
    expect(hopTiles(i)).toHaveLength(8);
    hopTiles(i).forEach((tile, n) =>
      expect(hopStep(i, n, tile)).toEqual({ correct: true, points: n + 1, end: n === 7 }),
    );
    expect(hopStep(i, 0, 9)).toEqual({ correct: false, points: 0, end: true });
  }
});
it("waits for the sixth turn and totals points by side", () => {
  expect(tally([3, 1, 0, 2, 2])).toMatchObject({ scores: [5, 3], side: 1, round: 2, over: false });
  expect(tally([3, 1, 0, 2, 2, 2])).toMatchObject({ scores: [5, 5], over: true });
});

it("keeps old outdoor visits and tracks visits in either mode without double counting", async () => {
  const { badges, parseJournal } = await import("../lib/play-journal");
  const legacy = { recent: ["ban-bi", "nem-con", "nhay-lo-co", "keo-co"] };
  const counts = (data: object) =>
    badges(parseJournal(JSON.stringify(data)))
      .slice(3, 5)
      .map((b) => b.count);
  expect(counts(legacy)).toEqual([0, 4]);
  expect(
    counts({ ...legacy, yardScreen: ["ban-bi", "nem-con"], yardOutdoor: ["ban-bi", "nhay-lo-co"] }),
  ).toEqual([2, 3]);
});
