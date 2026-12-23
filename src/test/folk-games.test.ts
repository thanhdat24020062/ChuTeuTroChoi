import { describe, expect, it } from "vitest";

import {
  asScreen,
  ageLabel,
  gearLabel,
  AGE_OPTIONS,
  ACTIVITY_OPTIONS,
  GEAR_OPTIONS,
  durationLabel,
  FOLK_GAMES,
  matchCount,
  suggestGames,
  type GameChoice,
} from "@/lib/folk-games";

describe("game suggestions", () => {
  it("suggests only games that fit the players, the place and the age together", () => {
    const choice: GameChoice = {
      players: { min: 2, max: 2 },
      place: "trong-nha",
      age: { min: 9, max: 11 },
    };
    const { exact } = suggestGames(choice);
    const ids = exact.map((game) => game.id);

    expect(ids).toContain("o-an-quan");
    expect(ids).toContain("co-ganh");
    expect(ids).not.toContain("keo-co"); // needs a team and a yard
    expect(ids).not.toContain("tap-tam-vong"); // for younger children
    for (const game of exact) {
      expect(game.minPlayers).toBeLessThanOrEqual(2);
      expect(game.maxPlayers).toBeGreaterThanOrEqual(2);
      expect(game.places).toContain("trong-nha");
      expect(game.minAge).toBeLessThanOrEqual(11);
      expect(game.maxAge).toBeGreaterThanOrEqual(9);
    }
  });

  it("lists the games playable in the app before the others", () => {
    const { exact } = suggestGames({
      players: { min: 2, max: 2 },
      place: "san",
      age: { min: 9, max: 11 },
    });
    const firstOutdoorOnly = exact.findIndex((game) => !game.playPath);
    const lastPlayable = exact.map((game) => Boolean(game.playPath)).lastIndexOf(true);

    expect(lastPlayable).toBeGreaterThanOrEqual(0);
    expect(firstOutdoorOnly).toBeGreaterThan(lastPlayable);
  });

  it("does not recommend shared-device games for groups of three or more", () => {
    const { exact } = suggestGames({ players: { min: 3, max: 5 } });
    expect(exact.some((game) => game.playPath)).toBe(false);
    expect(suggestGames({ gear: "man-hinh" }).exact).toHaveLength(10);
  });

  it("offers near matches only when fewer than three games fit exactly", () => {
    const lonely: GameChoice = {
      players: { min: 1, max: 1 },
      place: "trong-nha",
      age: { min: 4, max: 5 },
      gear: "khong",
    };
    const few = suggestGames(lonely);
    expect(few.exact.length).toBeLessThan(3);
    expect(few.near.length).toBeGreaterThan(0);
    for (const game of few.near) expect(matchCount(game, lonely)).toBe(3);

    const many = suggestGames({
      players: { min: 6, max: 10 },
      place: "san",
      age: { min: 9, max: 11 },
    });
    expect(many.exact.length).toBeGreaterThanOrEqual(3);
    expect(many.near).toEqual([]);
  });

  it("offers games to older players without dropping the children's age limits", () => {
    for (const age of AGE_OPTIONS.filter((item) => item.min >= 16)) {
      const { exact } = suggestGames({ age });
      expect(exact.some((game) => game.playPath)).toBe(true);
      expect(exact.some((game) => !game.playPath)).toBe(true);
      expect(exact.every((game) => game.maxAge >= age.min)).toBe(true);
      expect(exact.some((game) => game.id === "tap-tam-vong")).toBe(false);
    }
    expect(FOLK_GAMES.every((game) => !ageLabel(game).includes("Infinity"))).toBe(true);
  });

  it("handles partial selections and respects activity and equipment even on near matches", () => {
    expect(suggestGames({}).exact).toHaveLength(FOLK_GAMES.length);
    for (const { id: activity } of ACTIVITY_OPTIONS) {
      for (const { id: gear } of GEAR_OPTIONS) {
        const expected = (gear === "man-hinh" ? FOLK_GAMES.map(asScreen) : FOLK_GAMES).filter(
          (game) => game.activity === activity && game.gear === gear,
        );
        const { exact, near } = suggestGames({ activity, gear });
        expect(exact).toHaveLength(expected.length);
        for (const game of [...exact, ...near]) {
          expect(game.gear).toBe(gear);
          expect(game.activity).toBe(activity);
          expect(gearLabel(game)).toBeTruthy();
        }
      }
    }
  });

  it("can filter by all five criteria and report no results", () => {
    const choice: GameChoice = {
      age: { min: 18, max: 99 },
      players: { min: 1, max: 1 },
      place: "san",
      activity: "manh",
      gear: "don-gian",
    };
    expect(suggestGames(choice).exact.map((g) => g.id)).toEqual(["nhay-day"]);
    expect(suggestGames({ ...choice, gear: "man-hinh" }).exact).toEqual([]);
  });

  it("gives every game a positive suggested play time", () => {
    for (const game of FOLK_GAMES) {
      expect(game.minMinutes).toBeGreaterThan(0);
      expect(game.maxMinutes).toBeGreaterThanOrEqual(game.minMinutes);
      expect(durationLabel(game)).toContain("phút");
    }
    expect(durationLabel({ ...FOLK_GAMES[0]!, minMinutes: 10, maxMinutes: 20 })).toBe("10–20 phút");
    expect(durationLabel({ ...FOLK_GAMES[0]!, minMinutes: 5, maxMinutes: 5 })).toBe("5 phút");
  });
});
