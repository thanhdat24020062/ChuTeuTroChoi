import { describe, expect, it } from "vitest";
import { resolveHandRound, handScore, machineHand } from "@/lib/hand-games";
import { onlineGames } from "@/lib/folk-games";

describe("Online menu and hand games", () => {
  it("lists every playable game once", () => {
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
  it("awards points for rock over scissors, scissors over paper and paper over rock", () => {
    for (let sign = 0; sign < 3; sign++) {
      const beaten = (sign + 1) % 3;
      expect(resolveHandRound("oan-tu-ti", 0, sign, sign).winner).toBeNull();
      expect(resolveHandRound("oan-tu-ti", 0, sign, beaten).winner).toBe(0);
      expect(resolveHandRound("oan-tu-ti", 0, beaten, sign).winner).toBe(1);
    }
  });
  it("alternates hiding and guessing even after a wrong guess", () => {
    const play = (turn: number, guess: number) => resolveHandRound("tap-tam-vong", turn, 0, guess);
    const match = [play(0, 0), play(1, 1), play(2, 1), play(3, 0)];
    expect(match.map((turn) => turn.winner)).toEqual([1, 1, 0, 0]);
    expect(handScore(match)).toEqual([2, 2]);
    expect(machineHand("tap-tam-vong", () => 0.999)).toBe(1);
    expect(machineHand("oan-tu-ti", () => 0.999)).toBe(2);
  });
});
