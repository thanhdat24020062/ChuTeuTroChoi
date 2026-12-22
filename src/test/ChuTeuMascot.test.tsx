import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChuTeuMascot } from "@/components/ChuTeuMascot";

describe("Chú Tễu", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("cycles through greetings on taps and still cheers when the score changes", () => {
    const { getByRole, rerender } = render(<ChuTeuMascot />);
    const mascot = getByRole("button");
    for (const gesture of ["wink", "bow", "hop", "look", "wink"]) {
      fireEvent.click(mascot);
      expect(mascot).toHaveAttribute("data-gesture", gesture);
    }
    rerender(<ChuTeuMascot cheer={1} />);
    expect(mascot).toHaveAttribute("data-gesture", "hop");
    act(() => vi.advanceTimersByTime(1700));
    expect(mascot).not.toHaveAttribute("data-gesture");
  });

  it("waits for inactivity before greeting and stops when unmounted", () => {
    const { getByRole, unmount } = render(<ChuTeuMascot />);
    const mascot = getByRole("button");
    act(() => vi.advanceTimersByTime(9000));
    fireEvent.keyDown(window, { key: "Tab" });
    act(() => vi.advanceTimersByTime(1000));
    expect(mascot).not.toHaveAttribute("data-gesture");
    act(() => vi.advanceTimersByTime(8500));
    expect(mascot).toHaveAttribute("data-gesture", "wink");
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("respects reduced motion for automatic greetings", () => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...media, matches: true });
    const { getByRole } = render(<ChuTeuMascot />);
    act(() => vi.advanceTimersByTime(9500));
    expect(getByRole("button")).not.toHaveAttribute("data-gesture");
  });
});
