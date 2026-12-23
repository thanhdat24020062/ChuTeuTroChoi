import { StrictMode } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { ChuTeuMascot, type TeuPose } from "../components/ChuTeuMascot";

let visible: (value: boolean) => void;
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        visible = (value) => cb([{ isIntersecting: value }]);
      }
      observe() {
        visible(true);
      }
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const advance = (n: number) =>
  act(() => {
    vi.advanceTimersByTime(n);
  });
const puppet = (pose: TeuPose = "idle") => (
  <StrictMode>
    <ChuTeuMascot pose={pose} />
  </StrictMode>
);

it("alternates idle gestures and cancels the idle clock for a single greeting", () => {
  const ui = render(puppet());
  const button = ui.getByRole("button");
  const pose = () => button.dataset["gesture"];
  advance(2000);
  expect(pose()).toBe("blink");
  advance(5000);
  expect(pose()).toBe("fan");
  advance(1200);
  expect(pose()).toBe("idle");
  advance(2000);
  expect(pose()).toBe("tilt");
  fireEvent.click(button);
  advance(900);
  for (let i = 0; i < 20; i++) fireEvent.click(button);
  expect(pose()).toBe("greet");
  advance(350);
  expect(pose()).toBe("idle");
  expect(vi.getTimerCount()).toBe(1);
  ui.unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it("keeps the paper and grip on one forearm and cycles tricks only after a greeting ends", () => {
  const button = render(puppet()).getByRole("button");
  const fist = button.querySelector(".teu-forearm .teu-fist");
  expect(fist?.querySelector(".teu-fan")).toBeTruthy();
  expect(fist?.querySelector(".teu-grip")).toBeTruthy();
  for (const trick of ["fan", "wink", "hop", "bow", "look", "fan"]) {
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button.dataset["trick"]).toBe(trick);
    expect(button.querySelector(".teu-sparkles")).toBeTruthy();
    advance(1250);
    expect(button.dataset["gesture"]).toBe("idle");
    expect(vi.getTimerCount()).toBe(1);
  }
});

it("prioritizes feedback and stops when out of view", () => {
  const ui = render(puppet());
  const b = ui.getByRole("button");
  advance(7000);
  for (const pose of ["listen", "story", "think", "encourage", "celebrate"] as const) {
    ui.rerender(puppet(pose));
    expect(b.dataset["gesture"]).toBe(pose);
    expect(vi.getTimerCount()).toBe(1);
  }
  fireEvent.click(b);
  expect(b.dataset["gesture"]).toBe("celebrate");
  act(() => visible(false));
  expect(vi.getTimerCount()).toBe(0);
  expect(b.dataset["gesture"]).toBe("idle");
});
it("never starts the clock under reduced motion", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ ...window.matchMedia("all"), matches: true });
  const b = render(puppet("celebrate")).getByRole("button");
  fireEvent.click(b);
  advance(20000);
  expect(b.dataset["gesture"]).toBe("idle");
  expect(vi.getTimerCount()).toBe(0);
});

it("greets on taps and still cheers when the score changes", () => {
  const { getByRole, rerender } = render(<ChuTeuMascot />);
  const mascot = getByRole("button");
  for (let i = 0; i < 5; i++) {
    fireEvent.click(mascot);
    expect(mascot).toHaveAttribute("data-gesture", "greet");
  }
  rerender(<ChuTeuMascot cheer={1} />);
  expect(mascot).toHaveAttribute("data-gesture", "celebrate");
  act(() => vi.advanceTimersByTime(1700));
  expect(mascot).toHaveAttribute("data-gesture", "idle");
});

it("randomizes each fan interval from five to nine seconds and cleans up on unmount", () => {
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  const { getByRole, unmount } = render(<ChuTeuMascot />);
  const mascot = getByRole("button");
  random.mockReturnValue(0.9999);
  act(() => vi.advanceTimersByTime(4999));
  expect(mascot).toHaveAttribute("data-gesture", "idle");
  act(() => vi.advanceTimersByTime(1));
  expect(mascot).toHaveAttribute("data-gesture", "fan");
  act(() => vi.advanceTimersByTime(1200 + 8998));
  expect(mascot).toHaveAttribute("data-gesture", "idle");
  act(() => vi.advanceTimersByTime(2));
  expect(mascot).toHaveAttribute("data-gesture", "fan");
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("respects reduced motion for automatic greetings", () => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  vi.spyOn(window, "matchMedia").mockReturnValue({ ...media, matches: true });
  const { getByRole } = render(<ChuTeuMascot />);
  act(() => vi.advanceTimersByTime(9500));
  expect(getByRole("button")).toHaveAttribute("data-gesture", "idle");
});
