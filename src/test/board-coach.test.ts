import { describe, expect, it } from "vitest";
import { boardAnalysis } from "../lib/board-coach";
import * as quan from "../lib/oanquan";
import * as ganh from "../lib/coganh";
const initial = { mode: "computer", moves: [], selected: null, vertical: false, animating: false };
const ask = (id: string, data: unknown, text: string) => boardAnalysis(id, data, text)!.answer;
describe("Live board coach", () => {
  it("only accepts histories of legal moves for the active game", () => {
    expect(boardAnalysis("co-ganh", undefined, "test")).toBeUndefined();
    for (const moves of [
      [[0, 6]],
      [
        [14, 13],
        [13, 12],
      ],
      [[100, 20]],
    ])
      expect(() => ask("co-ganh", { ...initial, moves }, "test")).toThrow();
    expect(() => ask("o-an-quan", { ...initial, moves: [[1, 2]] }, "test")).toThrow();
    expect(() => ask("co-ganh", { ...initial, scores: [90, 0] }, "test")).toThrow();
    expect(() => ask("cau-do", initial, "test")).toThrow();
  });
  it("uses coordinates and matches the strongest Cờ gánh hint", () => {
    const move = ganh.chooseComputerMove(ganh.createGame(), () => 0, "Khó")!;
    const name = (n: number) => "ABCDE"[n % 5] + String(1 + Math.floor(n / 5));
    expect(ask("co-ganh", initial, "Gợi ý")).toContain(name(move.from) + " → " + name(move.to));
    expect(ask("co-ganh", initial, "E3 sang A1")).toContain("Không có nước đi hợp lệ");
  });
  it("evaluates the human even after the bot plays", () => {
    const data = {
      ...initial,
      moves: [
        [14, 13],
        [0, 6],
      ],
    };
    const answer = ask("co-ganh", data, "Nước vừa rồi của mình tốt không?");
    expect(answer).toContain("Bạn (đỏ) đã đi E3 → D3");
    expect(answer).toContain("Máy (xanh) đã đáp A1 → B2");
    expect(ask("co-ganh", data, "Máy vừa đi thế nào?")).toContain("Máy (xanh) đã đi A1 → B2");
    expect(ask("co-ganh", { ...data, mode: "two" }, "nước vừa rồi")).toContain(
      "Người chơi 2 (xanh) đã đi A1 → B2",
    );
  });
  it("describes selected cells, axes and pending animation accurately", () => {
    expect(ask("o-an-quan", { ...initial, selected: 2 }, "ô đang chọn")).toContain(
      "ô 2, rải sang trái",
    );
    const answer = ask("o-an-quan", { ...initial, vertical: true }, "nên đi đâu");
    expect(answer).toContain("ô 2, rải xuống");
    expect(answer).toContain("6 điểm");
    expect(
      ask("o-an-quan", { ...initial, animating: true, moves: [[2, 1]] }, "nước trước"),
    ).toContain("Dự tính");
    expect(ask("o-an-quan", initial, "nước trước")).toContain("Chưa có nước");
  });
  it("distinguishes greedy captures from the best defense against a reply", () => {
    const moves = [
      [1, -1],
      [10, 1],
      [4, -1],
      [9, 1],
      [2, -1],
    ];
    const answer = ask("o-an-quan", { ...initial, mode: "two", moves }, "ăn nhiều nhất");
    expect(answer).toContain("ô 4, rải sang trái");
    expect(answer).toContain("13 điểm");
    expect(answer).toContain("ô 5, rải sang trái");
    expect(answer).toContain("kém 2 điểm");
  });
  it("minimizes over every legal reply, also when a round ends", () => {
    let state = quan.createGame();
    for (let i = 0; i < 80 && !state.over; i++) {
      const me = state.turn,
        lead = (s: quan.GameState) => s.scores[me] - s.scores[1 - me]!;
      const opts = quan.evaluateMoves(state);
      for (const option of opts) {
        const next = quan.playMove(state, option.move).next;
        expect(option.value).toBe(
          next.over
            ? lead(next)
            : Math.min(...quan.legalMoves(next).map((r) => lead(quan.playMove(next, r).next))),
        );
      }
      const move = quan.chooseComputerMove(state, () => 0, "Khó")!;
      expect(opts.find((o) => o.move.cell === move.cell && o.move.dir === move.dir)?.value).toEqual(
        Math.max(...opts.map((o) => o.value)),
      );
      state = quan.playMove(state, move).next;
    }
    expect(state.over).toBe(true);
    expect(quan.evaluateMoves(state)).toEqual([]);
  });
});
