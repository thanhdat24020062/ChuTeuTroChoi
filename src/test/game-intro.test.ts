import { describe, expect, it } from "vitest";
import { asOutdoor, boardSearch, FOLK_GAMES, riddleSearch } from "@/lib/folk-games";
import { outdoorGuides } from "@/lib/outdoor-guides";
import { buildRound, computerAnswer, matchStatus, MATCH_LENGTH } from "@/lib/riddle-game";

describe("Game introductions", () => {
  it("keeps the guide open until a valid mode is selected", () => {
    for (const validate of [boardSearch, riddleSearch]) {
      expect(validate({})).toEqual({});
      expect(validate({ mode: "invalid" })).toEqual({});
      expect(validate({ mode: "two" })).toEqual({ mode: "two" });
      expect(validate({ mode: "computer" })).toEqual({ mode: "computer" });
    }
    expect(boardSearch({ mode: "solo" })).toEqual({});
    expect(riddleSearch({ mode: "solo" })).toEqual({ mode: "solo" });
  });

  it("gives each real-world game an illustration and three steps", () => {
    const outdoor = FOLK_GAMES.map(asOutdoor).filter((game) => !game.playPath);
    expect(outdoor.length).toBe(24);
    for (const game of outdoor) expect(outdoorGuides[game.id]?.filter(Boolean)).toHaveLength(4);
  });
});

describe("Riddle matches", () => {
  const riddle = {
    id: "1",
    category: "con-vat",
    question: "Con gì gáy ò ó o?",
    answer: "Gà trống",
  };
  const bank = ["Gà trống", "Vịt", "Mèo", "Bò", "Mèo"].map((answer, i) => ({
    ...riddle,
    id: String(i + 1),
    answer,
  }));
  const round = buildRound(riddle, bank, () => 0.5);

  it("offers distinct answers and the simulated player only picks visible choices", () => {
    expect(new Set(round.options).size).toBe(4);
    expect(computerAnswer(round, () => 0)).toBe(riddle.answer);
    const mistake = computerAnswer(round, () => 0.9);
    expect(mistake).not.toBe(riddle.answer);
    expect(round.options).toContain(mistake);
  });

  it("alternates even after mistakes and gives five turns to each side", () => {
    expect(matchStatus([]).next).toBe(0);
    expect(matchStatus([false])).toMatchObject({ next: 1, over: false, scores: [0, 0] });
    expect(matchStatus([false, true])).toMatchObject({ next: 0, scores: [0, 1], winner: null });
    const results = Array.from({ length: MATCH_LENGTH }, (_, i) => i % 2 === 0);
    expect(matchStatus(results)).toMatchObject({ over: true, winner: 0, scores: [5, 0] });
    expect(matchStatus(results.map((value) => !value))).toMatchObject({
      over: true,
      winner: 1,
      scores: [0, 5],
    });
    expect(matchStatus(results.map(() => true))).toMatchObject({
      over: true,
      winner: null,
      scores: [5, 5],
    });
  });
});
