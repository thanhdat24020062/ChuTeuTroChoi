import { StrictMode } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Swallows } from "../components/folk-art";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("takes turns in the flock and cancels the only timer when out of view", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  let show: (visible: boolean) => void;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        show = (isIntersecting) => cb([{ isIntersecting }]);
      }
      observe() {
        show(true);
      }
      disconnect() {}
    },
  );
  const { container, unmount } = render(
    <StrictMode>
      <Swallows />
    </StrictMode>,
  );
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  const active = () => container.querySelectorAll("[data-flapping]");
  const birds = new Set<Element>();
  advance(700);
  for (let i = 0; i < 3; i++) {
    expect(active()).toHaveLength(1);
    birds.add(active().item(0));
    expect(vi.getTimerCount()).toBe(1);
    advance(750);
    expect(active()).toHaveLength(0);
    advance(1600);
  }
  expect(birds.size).toBe(3);
  act(() => show(false));
  expect(vi.getTimerCount()).toBe(0);
  expect(active()).toHaveLength(0);
  act(() => show(true));
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
