import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useTeuFeedback } from "../hooks/use-teu-feedback";
import { answerCue, errorCue, exampleCue, ganhCue, outcome, quanCue } from "../lib/teu-feedback";
import * as quan from "../lib/oanquan";
import * as ganh from "../lib/coganh";
import { replay } from "../lib/practice";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("combines successive captures and attributes the whole turn to the mover", () => {
  const before = replay(quan, [
    { cell: 2, dir: 1 },
    { cell: 10, dir: 1 },
  ]);
  const { steps, next } = quan.playMove(before, { cell: 3, dir: -1 });
  expect(steps.filter((s) => s.kind === "capture")).toHaveLength(2);
  expect(quanCue("computer", steps, next)?.lines[0]).toBe("Bạn ăn 2 ô, được 9 điểm!");
  const m = quan.playMove(quan.playMove(quan.createGame(), { cell: 2, dir: 1 }).next, {
    cell: 9,
    dir: -1,
  });
  expect(quanCue("computer", m.steps, m.next)?.lines.every((l) => l.startsWith("Máy"))).toBe(true);
});
it("uses the pair wording only for one actual two-piece gánh", () => {
  const before = replay(ganh, [
    { from: 15, to: 16 },
    { from: 10, to: 15 },
  ]);
  const { steps, next } = ganh.playMove(before, { from: 16, to: 10 });
  expect(ganhCue("computer", steps, next)?.lines[0]).toBe("Bạn vừa đổi màu hai quân cùng lúc!");
  const flipped = steps.find((s) => s.kind === "ganh")!;
  expect(
    ganhCue("two", [...steps, { ...flipped, kind: "chet", flipped: [3] }], next)?.lines[0],
  ).toContain("3 quân");
  expect(ganhCue("computer", [{ ...flipped, kind: "chet" }], next)?.lines.join(" ")).not.toContain(
    "hai quân cùng lúc",
  );
});
it("debounces five mistakes, offers an example and cancels it on progress", () => {
  const { result } = renderHook(useTeuFeedback);
  act(() => {
    for (let i = 0; i < 5; i++) result.current.mistake("Ô trống.", "ô 1 đỏ");
  });
  const line = result.current.visible;
  expect(line?.kind).toBe("error");
  act(() => {
    vi.advanceTimersByTime(4499);
  });
  expect(result.current.visible).toBe(line);
  act(() => {
    vi.advanceTimersByTime(501);
  });
  expect(result.current.visible?.kind).toBe("example");
  act(() => {
    result.current.clearError();
    result.current.mistake("Ô trống.", "ô 1 đỏ");
    result.current.mistake("Ô trống.", "ô 1 đỏ");
    result.current.clearError();
    vi.advanceTimersByTime(5000);
  });
  expect(result.current.visible).toBeNull();
});
it("retains inline errors when muted, permits manual recall and forgets a reset game", () => {
  const { result } = renderHook(useTeuFeedback);
  act(() => {
    result.current.toggle();
    result.current.mistake("Sai hàng.", "ô 2 đỏ");
  });
  expect(result.current.visible).toBeNull();
  expect(result.current.error).toContain("ô 2 đỏ");
  act(() => {
    result.current.reopen();
  });
  expect(result.current.visible?.text).toBe(result.current.error);
  act(() => {
    result.current.reset();
    vi.advanceTimersByTime(6000);
  });
  expect(result.current.last).toBeNull();
  expect(result.current.error).toBe("");
});
it("gives results priority even for a losing last capture, then clears the match", () => {
  const before = replay(quan, [
    { cell: 2, dir: -1 },
    { cell: 7, dir: -1 },
    { cell: 4, dir: -1 },
    { cell: 10, dir: -1 },
  ]);
  const { steps, next } = quan.playMove(before, { cell: 5, dir: -1 });
  expect(next.scores).toEqual([30, 40]);
  const { result } = renderHook(useTeuFeedback);
  act(() => {
    result.current.say(answerCue("two", 0, true));
    result.current.say(quanCue("computer", steps, next));
    result.current.say(answerCue("computer", 0, true));
  });
  expect(result.current.visible?.kind).toBe("loss");
  act(() => {
    result.current.reset();
    result.current.say(outcome("two", null));
  });
  expect(result.current.visible?.kind).toBe("draw");
});
it("rotates three short variants without needing the riddle answer", () => {
  const { result } = renderHook(useTeuFeedback);
  for (const cue of [
    answerCue("two", 1, false),
    answerCue("solo", 0, true),
    answerCue("solo", 0, true, true),
    outcome("computer", 0),
    outcome("computer", 1),
    outcome("two", null),
    errorCue("Ô trống.", "ô 3 đỏ"),
    exampleCue,
  ]) {
    const lines = new Set();
    for (let i = 0; i < 3; i++) {
      act(() => {
        result.current.reset();
        result.current.say(cue);
      });
      lines.add(result.current.visible?.text);
    }
    expect(lines.size).toBe(3);
  }
});
